const express = require('express');
const Order = require('../models/Order');
const Route = require('../models/Route');
const { auth, requireRole } = require('../middleware/auth');
const { validateOrder, validateObjectId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/orders
// @desc    Get all orders with pagination
// @access  Private
router.get('/', auth, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const orders = await Order.find()
      .populate('assignedDriver', 'name')
      .sort({ orderId: 1 })
      .skip(skip)
      .limit(limit);

    const total = await Order.countDocuments();

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit
        }
      }
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching orders'
    });
  }
});

// @route   GET /api/orders/:id
// @desc    Get order by ID
// @access  Private
router.get('/:id', auth, validateObjectId, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('assignedDriver', 'name');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      data: { order }
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order'
    });
  }
});

// @route   GET /api/orders/by-order-id/:orderId
// @desc    Get order by order ID number
// @access  Private
router.get('/by-order-id/:orderId', auth, async (req, res) => {
  try {
    const orderId = parseInt(req.params.orderId);
    
    if (isNaN(orderId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID'
      });
    }

    const order = await Order.findOne({ orderId }).populate('assignedDriver', 'name');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      data: { order }
    });
  } catch (error) {
    console.error('Get order by order ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order'
    });
  }
});

// @route   POST /api/orders
// @desc    Create new order
// @access  Private (Manager/Admin)
router.post('/', auth, requireRole(['manager', 'admin']), validateOrder, async (req, res) => {
  try {
    const { orderId, valueRs, routeId, deliveryTimeMinutes, assignedDriver } = req.body;

    // Check if order with same orderId already exists
    const existingOrder = await Order.findOne({ orderId });

    if (existingOrder) {
      return res.status(400).json({
        success: false,
        message: 'Order with this ID already exists'
      });
    }

    // Verify route exists
    const route = await Route.findOne({ routeId, isActive: true });
    if (!route) {
      return res.status(400).json({
        success: false,
        message: 'Route not found'
      });
    }

    const order = new Order({
      orderId,
      valueRs,
      routeId,
      deliveryTimeMinutes,
      assignedDriver
    });

    // Calculate initial metrics
    order.fuelCost = route.calculateFuelCost();
    order.isOnTime = !route.isDeliveryLate(deliveryTimeMinutes);
    
    if (!order.isOnTime) {
      order.penalties = 50; // Late delivery penalty
    }

    order.calculateProfit(route);

    await order.save();

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: { order }
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating order'
    });
  }
});

// @route   PUT /api/orders/:id
// @desc    Update order
// @access  Private (Manager/Admin)
router.put('/:id', auth, requireRole(['manager', 'admin']), validateObjectId, validateOrder, async (req, res) => {
  try {
    const { orderId, valueRs, routeId, deliveryTimeMinutes, assignedDriver } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if orderId is being changed and if it conflicts
    if (orderId !== order.orderId) {
      const existingOrder = await Order.findOne({ 
        orderId,
        _id: { $ne: req.params.id }
      });

      if (existingOrder) {
        return res.status(400).json({
          success: false,
          message: 'Order with this ID already exists'
        });
      }
    }

    // Verify route exists
    const route = await Route.findOne({ routeId, isActive: true });
    if (!route) {
      return res.status(400).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Update order
    order.orderId = orderId;
    order.valueRs = valueRs;
    order.routeId = routeId;
    order.deliveryTimeMinutes = deliveryTimeMinutes;
    order.assignedDriver = assignedDriver;

    // Recalculate metrics
    order.fuelCost = route.calculateFuelCost();
    order.isOnTime = !route.isDeliveryLate(deliveryTimeMinutes);
    
    order.penalties = 0;
    order.bonuses = 0;
    
    if (!order.isOnTime) {
      order.penalties = 50; // Late delivery penalty
    }

    order.calculateProfit(route);

    await order.save();

    res.json({
      success: true,
      message: 'Order updated successfully',
      data: { order }
    });
  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating order'
    });
  }
});

// @route   DELETE /api/orders/:id
// @desc    Delete order
// @access  Private (Manager/Admin)
router.delete('/:id', auth, requireRole(['manager', 'admin']), validateObjectId, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    await Order.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Order deleted successfully'
    });
  } catch (error) {
    console.error('Delete order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting order'
    });
  }
});

// @route   GET /api/orders/stats/overview
// @desc    Get order statistics
// @access  Private
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    
    const onTimeOrders = await Order.countDocuments({ isOnTime: true });
    const lateOrders = await Order.countDocuments({ isOnTime: false });
    
    const totalValue = await Order.aggregate([
      { $group: { _id: null, total: { $sum: '$valueRs' } } }
    ]);

    const totalProfit = await Order.aggregate([
      { $group: { _id: null, total: { $sum: '$profit' } } }
    ]);

    const avgOrderValue = await Order.aggregate([
      { $group: { _id: null, avg: { $avg: '$valueRs' } } }
    ]);

    const highValueOrders = await Order.countDocuments({ valueRs: { $gt: 1000 } });

    res.json({
      success: true,
      data: {
        totalOrders,
        onTimeOrders,
        lateOrders,
        totalValue: totalValue[0]?.total || 0,
        totalProfit: totalProfit[0]?.total || 0,
        averageOrderValue: avgOrderValue[0]?.avg || 0,
        highValueOrders,
        efficiencyScore: totalOrders > 0 ? (onTimeOrders / totalOrders) * 100 : 0
      }
    });
  } catch (error) {
    console.error('Get order stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order statistics'
    });
  }
});

module.exports = router;
