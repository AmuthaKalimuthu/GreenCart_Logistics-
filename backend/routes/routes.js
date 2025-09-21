const express = require('express');
const Route = require('../models/Route');
const { auth, requireRole } = require('../middleware/auth');
const { validateRoute, validateObjectId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/routes
// @desc    Get all routes with pagination
// @access  Private
router.get('/', auth, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const routes = await Route.find({ isActive: true })
      .sort({ routeId: 1 })
      .skip(skip)
      .limit(limit);

    const total = await Route.countDocuments({ isActive: true });

    res.json({
      success: true,
      data: {
        routes,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit
        }
      }
    });
  } catch (error) {
    console.error('Get routes error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching routes'
    });
  }
});

// @route   GET /api/routes/:id
// @desc    Get route by ID
// @access  Private
router.get('/:id', auth, validateObjectId, async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);
    
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    res.json({
      success: true,
      data: { route }
    });
  } catch (error) {
    console.error('Get route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching route'
    });
  }
});

// @route   GET /api/routes/by-route-id/:routeId
// @desc    Get route by route ID number
// @access  Private
router.get('/by-route-id/:routeId', auth, async (req, res) => {
  try {
    const routeId = parseInt(req.params.routeId);
    
    if (isNaN(routeId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid route ID'
      });
    }

    const route = await Route.findOne({ routeId, isActive: true });
    
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    res.json({
      success: true,
      data: { route }
    });
  } catch (error) {
    console.error('Get route by route ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching route'
    });
  }
});

// @route   POST /api/routes
// @desc    Create new route
// @access  Private (Manager/Admin)
router.post('/', auth, requireRole(['manager', 'admin']), validateRoute, async (req, res) => {
  try {
    const { routeId, distanceKm, trafficLevel, baseTimeMinutes } = req.body;

    // Check if route with same routeId already exists
    const existingRoute = await Route.findOne({ 
      routeId,
      isActive: true 
    });

    if (existingRoute) {
      return res.status(400).json({
        success: false,
        message: 'Route with this ID already exists'
      });
    }

    const route = new Route({
      routeId,
      distanceKm,
      trafficLevel,
      baseTimeMinutes
    });

    await route.save();

    res.status(201).json({
      success: true,
      message: 'Route created successfully',
      data: { route }
    });
  } catch (error) {
    console.error('Create route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating route'
    });
  }
});

// @route   PUT /api/routes/:id
// @desc    Update route
// @access  Private (Manager/Admin)
router.put('/:id', auth, requireRole(['manager', 'admin']), validateObjectId, validateRoute, async (req, res) => {
  try {
    const { routeId, distanceKm, trafficLevel, baseTimeMinutes } = req.body;

    const route = await Route.findById(req.params.id);
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Check if routeId is being changed and if it conflicts
    if (routeId !== route.routeId) {
      const existingRoute = await Route.findOne({ 
        routeId,
        isActive: true,
        _id: { $ne: req.params.id }
      });

      if (existingRoute) {
        return res.status(400).json({
          success: false,
          message: 'Route with this ID already exists'
        });
      }
    }

    // Update route
    route.routeId = routeId;
    route.distanceKm = distanceKm;
    route.trafficLevel = trafficLevel;
    route.baseTimeMinutes = baseTimeMinutes;

    await route.save();

    res.json({
      success: true,
      message: 'Route updated successfully',
      data: { route }
    });
  } catch (error) {
    console.error('Update route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating route'
    });
  }
});

// @route   DELETE /api/routes/:id
// @desc    Delete route (soft delete)
// @access  Private (Manager/Admin)
router.delete('/:id', auth, requireRole(['manager', 'admin']), validateObjectId, async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Soft delete
    route.isActive = false;
    await route.save();

    res.json({
      success: true,
      message: 'Route deleted successfully'
    });
  } catch (error) {
    console.error('Delete route error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting route'
    });
  }
});

// @route   GET /api/routes/stats/overview
// @desc    Get route statistics
// @access  Private
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const totalRoutes = await Route.countDocuments({ isActive: true });
    
    const trafficStats = await Route.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$trafficLevel', count: { $sum: 1 } } }
    ]);

    const avgDistance = await Route.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, avgDistance: { $avg: '$distanceKm' } } }
    ]);

    const avgBaseTime = await Route.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, avgBaseTime: { $avg: '$baseTimeMinutes' } } }
    ]);

    res.json({
      success: true,
      data: {
        totalRoutes,
        trafficLevelDistribution: trafficStats,
        averageDistance: avgDistance[0]?.avgDistance || 0,
        averageBaseTime: avgBaseTime[0]?.avgBaseTime || 0
      }
    });
  } catch (error) {
    console.error('Get route stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching route statistics'
    });
  }
});

module.exports = router;
