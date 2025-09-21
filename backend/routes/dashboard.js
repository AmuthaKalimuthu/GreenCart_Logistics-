const express = require('express');
const Driver = require('../models/Driver');
const Route = require('../models/Route');
const Order = require('../models/Order');
const Simulation = require('../models/Simulation');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/dashboard/overview
// @desc    Get dashboard overview data
// @access  Private
router.get('/overview', auth, async (req, res) => {
  try {
    // Get basic counts
    const [totalDrivers, totalRoutes, totalOrders, totalSimulations] = await Promise.all([
      Driver.countDocuments({ isActive: true }),
      Route.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Simulation.countDocuments({ runBy: req.user._id })
    ]);

    // Get order statistics
    const orderStats = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalValue: { $sum: '$valueRs' },
          totalProfit: { $sum: '$profit' },
          onTimeDeliveries: { $sum: { $cond: ['$isOnTime', 1, 0] } },
          lateDeliveries: { $sum: { $cond: ['$isOnTime', 0, 1] } },
          totalFuelCost: { $sum: '$fuelCost' },
          totalPenalties: { $sum: '$penalties' },
          totalBonuses: { $sum: '$bonuses' }
        }
      }
    ]);

    const stats = orderStats[0] || {
      totalValue: 0,
      totalProfit: 0,
      onTimeDeliveries: 0,
      lateDeliveries: 0,
      totalFuelCost: 0,
      totalPenalties: 0,
      totalBonuses: 0
    };

    // Calculate efficiency score
    const totalDeliveries = stats.onTimeDeliveries + stats.lateDeliveries;
    const efficiencyScore = totalDeliveries > 0 ? (stats.onTimeDeliveries / totalDeliveries) * 100 : 0;

    // Get recent simulations
    const recentSimulations = await Simulation.find({ runBy: req.user._id })
      .select('simulationId createdAt results.efficiencyScore results.totalProfit status')
      .sort({ createdAt: -1 })
      .limit(5);

    // Get driver fatigue statistics
    const fatiguedDrivers = await Driver.countDocuments({
      isActive: true,
      'pastWeekHours.6': { $gt: 8 }
    });

    // Get route traffic distribution
    const trafficDistribution = await Route.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$trafficLevel', count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalDrivers,
          totalRoutes,
          totalOrders,
          totalSimulations,
          fatiguedDrivers
        },
        kpis: {
          totalProfit: stats.totalProfit,
          efficiencyScore: Math.round(efficiencyScore * 100) / 100,
          onTimeDeliveries: stats.onTimeDeliveries,
          lateDeliveries: stats.lateDeliveries,
          totalValue: stats.totalValue
        },
        costs: {
          totalFuelCost: stats.totalFuelCost,
          totalPenalties: stats.totalPenalties,
          totalBonuses: stats.totalBonuses
        },
        trafficDistribution,
        recentSimulations
      }
    });
  } catch (error) {
    console.error('Dashboard overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard data'
    });
  }
});

// @route   GET /api/dashboard/charts/delivery-performance
// @desc    Get delivery performance chart data
// @access  Private
router.get('/charts/delivery-performance', auth, async (req, res) => {
  try {
    const performanceData = await Order.aggregate([
      {
        $group: {
          _id: '$routeId',
          onTime: { $sum: { $cond: ['$isOnTime', 1, 0] } },
          late: { $sum: { $cond: ['$isOnTime', 0, 1] } },
          total: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'routes',
          localField: '_id',
          foreignField: 'routeId',
          as: 'route'
        }
      },
      {
        $unwind: '$route'
      },
      {
        $project: {
          routeId: '$_id',
          routeName: { $concat: ['Route ', { $toString: '$_id' }] },
          onTime: 1,
          late: 1,
          total: 1,
          efficiency: {
            $multiply: [
              { $divide: ['$onTime', '$total'] },
              100
            ]
          }
        }
      },
      { $sort: { routeId: 1 } }
    ]);

    res.json({
      success: true,
      data: performanceData
    });
  } catch (error) {
    console.error('Delivery performance chart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching delivery performance data'
    });
  }
});

// @route   GET /api/dashboard/charts/fuel-cost-breakdown
// @desc    Get fuel cost breakdown chart data
// @access  Private
router.get('/charts/fuel-cost-breakdown', auth, async (req, res) => {
  try {
    const fuelCostData = await Order.aggregate([
      {
        $lookup: {
          from: 'routes',
          localField: 'routeId',
          foreignField: 'routeId',
          as: 'route'
        }
      },
      {
        $unwind: '$route'
      },
      {
        $group: {
          _id: '$route.trafficLevel',
          totalCost: { $sum: '$fuelCost' },
          orderCount: { $sum: 1 },
          avgCost: { $avg: '$fuelCost' }
        }
      },
      {
        $project: {
          trafficLevel: '$_id',
          totalCost: 1,
          orderCount: 1,
          avgCost: { $round: ['$avgCost', 2] }
        }
      },
      { $sort: { trafficLevel: 1 } }
    ]);

    res.json({
      success: true,
      data: fuelCostData
    });
  } catch (error) {
    console.error('Fuel cost breakdown chart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching fuel cost data'
    });
  }
});

// @route   GET /api/dashboard/charts/driver-utilization
// @desc    Get driver utilization chart data
// @access  Private
router.get('/charts/driver-utilization', auth, async (req, res) => {
  try {
    const driverUtilization = await Order.aggregate([
      {
        $lookup: {
          from: 'drivers',
          localField: 'assignedDriver',
          foreignField: '_id',
          as: 'driver'
        }
      },
      {
        $unwind: {
          path: '$driver',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $group: {
          _id: '$assignedDriver',
          driverName: { $first: '$driver.name' },
          assignedOrders: { $sum: 1 },
          totalValue: { $sum: '$valueRs' },
          totalProfit: { $sum: '$profit' },
          onTimeDeliveries: { $sum: { $cond: ['$isOnTime', 1, 0] } },
          totalDeliveries: { $sum: 1 }
        }
      },
      {
        $project: {
          driverName: 1,
          assignedOrders: 1,
          totalValue: 1,
          totalProfit: 1,
          efficiency: {
            $multiply: [
              { $divide: ['$onTimeDeliveries', '$totalDeliveries'] },
              100
            ]
          }
        }
      },
      { $sort: { assignedOrders: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: driverUtilization
    });
  } catch (error) {
    console.error('Driver utilization chart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching driver utilization data'
    });
  }
});

// @route   GET /api/dashboard/charts/simulation-trends
// @desc    Get simulation trends chart data
// @access  Private
router.get('/charts/simulation-trends', auth, async (req, res) => {
  try {
    const simulationTrends = await Simulation.aggregate([
      { $match: { runBy: req.user._id, status: 'completed' } },
      {
        $project: {
          date: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: '$createdAt'
            }
          },
          efficiencyScore: '$results.efficiencyScore',
          totalProfit: '$results.totalProfit',
          onTimeDeliveries: '$results.onTimeDeliveries',
          totalDeliveries: '$results.totalDeliveries'
        }
      },
      {
        $group: {
          _id: '$date',
          avgEfficiency: { $avg: '$efficiencyScore' },
          avgProfit: { $avg: '$totalProfit' },
          totalSimulations: { $sum: 1 },
          avgOnTimeDeliveries: { $avg: '$onTimeDeliveries' },
          avgTotalDeliveries: { $avg: '$totalDeliveries' }
        }
      },
      {
        $project: {
          date: '$_id',
          avgEfficiency: { $round: ['$avgEfficiency', 2] },
          avgProfit: { $round: ['$avgProfit', 2] },
          totalSimulations: 1,
          avgOnTimeDeliveries: { $round: ['$avgOnTimeDeliveries', 1] },
          avgTotalDeliveries: { $round: ['$avgTotalDeliveries', 1] }
        }
      },
      { $sort: { date: 1 } },
      { $limit: 30 } // Last 30 days
    ]);

    res.json({
      success: true,
      data: simulationTrends
    });
  } catch (error) {
    console.error('Simulation trends chart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching simulation trends data'
    });
  }
});

module.exports = router;
