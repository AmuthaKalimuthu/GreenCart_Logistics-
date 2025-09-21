const express = require('express');
const Driver = require('../models/Driver');
const Route = require('../models/Route');
const Order = require('../models/Order');
const Simulation = require('../models/Simulation');
const { auth, requireRole } = require('../middleware/auth');
const { validateSimulation } = require('../middleware/validation');

const router = express.Router();

// @route   POST /api/simulation/run
// @desc    Run delivery simulation
// @access  Private (Manager/Admin)
router.post('/run', auth, requireRole(['manager', 'admin']), validateSimulation, async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { availableDrivers, routeStartTime, maxHoursPerDriver } = req.body;

    // Validate inputs
    const totalDrivers = await Driver.countDocuments({ isActive: true });
    if (availableDrivers > totalDrivers) {
      return res.status(400).json({
        success: false,
        message: `Only ${totalDrivers} drivers available, but ${availableDrivers} requested`
      });
    }

    // Create simulation record
    const simulation = new Simulation({
      inputs: {
        availableDrivers,
        routeStartTime,
        maxHoursPerDriver
      },
      runBy: req.user._id
    });

    await simulation.save();

    // Get available drivers (limit to requested number)
    const drivers = await Driver.find({ isActive: true })
      .limit(availableDrivers)
      .sort({ totalWorkHours: 1 }); // Prioritize less worked drivers

    // Check if enough drivers exist
    if (drivers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No active drivers found. Please add drivers first or run the seed script.'
      });
    }

    // Get all orders
    const orders = await Order.find().sort({ orderId: 1 });

    // Check if orders exist
    if (orders.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No orders found. Please add orders first or run the seed script.'
      });
    }

    // Get all routes
    const routes = await Route.find({ isActive: true });

    // Check if routes exist
    if (routes.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No active routes found. Please add routes first or run the seed script.'
      });
    }

    // Create route lookup map
    const routeMap = new Map();
    routes.forEach(route => {
      routeMap.set(route.routeId, route);
    });

    // Initialize simulation results
    const results = {
      totalProfit: 0,
      efficiencyScore: 0,
      onTimeDeliveries: 0,
      lateDeliveries: 0,
      totalDeliveries: 0, // Will be updated after processing
      fuelCostBreakdown: {
        total: 0,
        byTrafficLevel: { Low: 0, Medium: 0, High: 0 }
      },
      penalties: {
        total: 0,
        lateDeliveryPenalties: 0
      },
      bonuses: {
        total: 0,
        highValueBonuses: 0
      }
    };

    const orderAssignments = [];
    const driverUtilization = [];

    // Initialize driver utilization tracking
    drivers.forEach(driver => {
      driverUtilization.push({
        driverId: driver._id.toString(),
        driverName: driver.name,
        assignedOrders: 0,
        totalHours: 0,
        efficiency: driver.getEfficiencyMultiplier()
      });
    });

    // Assign orders to drivers using round-robin with efficiency consideration
    const processedOrders = [];
    const skippedOrders = [];
    
    orders.forEach((order, index) => {
      const driverIndex = index % drivers.length;
      const driver = drivers[driverIndex];
      const route = routeMap.get(order.routeId);

      if (!route) {
        console.warn(`Route ${order.routeId} not found for order ${order.orderId}`);
        skippedOrders.push(order.orderId);
        return;
      }
      
      processedOrders.push(order);

      // Calculate delivery metrics
      const efficiencyMultiplier = driver.getEfficiencyMultiplier();
      const adjustedDeliveryTime = order.deliveryTimeMinutes / efficiencyMultiplier;
      const isOnTime = adjustedDeliveryTime <= route.getExpectedDeliveryTime();

      // Calculate costs and profits
      const fuelCost = route.calculateFuelCost();
      let penalties = 0;
      let bonuses = 0;

      // Apply company rules
      if (!isOnTime) {
        penalties = 50; // Late delivery penalty
        results.penalties.lateDeliveryPenalties += penalties;
      }

      if (order.valueRs > 1000 && isOnTime) {
        bonuses = order.valueRs * 0.1; // High-value bonus
        results.bonuses.highValueBonuses += bonuses;
      }

      const profit = order.valueRs + bonuses - penalties - fuelCost;

      // Update results
      results.totalProfit += profit;
      results.fuelCostBreakdown.total += fuelCost;
      results.fuelCostBreakdown.byTrafficLevel[route.trafficLevel] += fuelCost;
      results.penalties.total += penalties;
      results.bonuses.total += bonuses;

      if (isOnTime) {
        results.onTimeDeliveries++;
      } else {
        results.lateDeliveries++;
      }

      // Track order assignment
      orderAssignments.push({
        orderId: order.orderId,
        driverId: driver._id.toString(),
        routeId: order.routeId,
        profit,
        isOnTime,
        penalties,
        bonuses,
        fuelCost
      });

      // Update driver utilization
      const driverUtil = driverUtilization[driverIndex];
      driverUtil.assignedOrders++;
      driverUtil.totalHours += (adjustedDeliveryTime / 60); // Convert to hours
    });

    // Update total deliveries with processed orders
    results.totalDeliveries = processedOrders.length;
    
    // Check if any orders were processed
    if (processedOrders.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No orders could be processed. All orders have invalid route references.'
      });
    }

    // Calculate efficiency score
    results.efficiencyScore = results.totalDeliveries > 0 
      ? (results.onTimeDeliveries / results.totalDeliveries) * 100 
      : 0;

    // Update simulation with results
    simulation.results = results;
    simulation.orderAssignments = orderAssignments;
    simulation.driverUtilization = driverUtilization;
    simulation.status = 'completed';
    simulation.executionTime = Date.now() - startTime;

    await simulation.save();

    const responseMessage = skippedOrders.length > 0 
      ? `Simulation completed successfully. ${skippedOrders.length} orders were skipped due to invalid routes.`
      : 'Simulation completed successfully';

    res.json({
      success: true,
      message: responseMessage,
      data: {
        simulationId: simulation.simulationId,
        results,
        orderAssignments,
        driverUtilization,
        executionTime: simulation.executionTime,
        ...(skippedOrders.length > 0 && { skippedOrders })
      }
    });

  } catch (error) {
    console.error('Simulation error:', error);
    
    // Update simulation status if it exists
    try {
      const simulation = await Simulation.findOne({ runBy: req.user._id }).sort({ createdAt: -1 });
      if (simulation && simulation.status === 'running') {
        simulation.status = 'failed';
        simulation.executionTime = Date.now() - startTime;
        await simulation.save();
      }
    } catch (updateError) {
      console.error('Error updating failed simulation:', updateError);
    }

    res.status(500).json({
      success: false,
      message: 'Simulation failed due to server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/simulation/history
// @desc    Get simulation history
// @access  Private
router.get('/history', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const simulations = await Simulation.find({ runBy: req.user._id })
      .select('-orderAssignments') // Exclude large data for list view
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Simulation.countDocuments({ runBy: req.user._id });

    res.json({
      success: true,
      data: {
        simulations,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit
        }
      }
    });
  } catch (error) {
    console.error('Get simulation history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching simulation history'
    });
  }
});

// @route   GET /api/simulation/:id
// @desc    Get simulation details
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const simulation = await Simulation.findById(req.params.id);
    
    if (!simulation) {
      return res.status(404).json({
        success: false,
        message: 'Simulation not found'
      });
    }

    // Check if user has access to this simulation
    if (simulation.runBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this simulation'
      });
    }

    res.json({
      success: true,
      data: { simulation }
    });
  } catch (error) {
    console.error('Get simulation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching simulation'
    });
  }
});

// @route   DELETE /api/simulation/:id
// @desc    Delete simulation
// @access  Private (Manager/Admin)
router.delete('/:id', auth, requireRole(['manager', 'admin']), async (req, res) => {
  try {
    const simulation = await Simulation.findById(req.params.id);
    
    if (!simulation) {
      return res.status(404).json({
        success: false,
        message: 'Simulation not found'
      });
    }

    // Check if user has access to this simulation
    if (simulation.runBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this simulation'
      });
    }

    await Simulation.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Simulation deleted successfully'
    });
  } catch (error) {
    console.error('Delete simulation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting simulation'
    });
  }
});

module.exports = router;
