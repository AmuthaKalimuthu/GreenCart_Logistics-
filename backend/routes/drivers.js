const express = require('express');
const Driver = require('../models/Driver');
const { auth, requireRole } = require('../middleware/auth');
const { validateDriver, validateObjectId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/drivers
// @desc    Get all drivers with pagination
// @access  Private
router.get('/', auth, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const drivers = await Driver.find({ isActive: true })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Driver.countDocuments({ isActive: true });

    res.json({
      success: true,
      data: {
        drivers,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit
        }
      }
    });
  } catch (error) {
    console.error('Get drivers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching drivers'
    });
  }
});

// @route   GET /api/drivers/:id
// @desc    Get driver by ID
// @access  Private
router.get('/:id', auth, validateObjectId, async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);
    
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver not found'
      });
    }

    res.json({
      success: true,
      data: { driver }
    });
  } catch (error) {
    console.error('Get driver error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching driver'
    });
  }
});

// @route   POST /api/drivers
// @desc    Create new driver
// @access  Private (Manager/Admin)
router.post('/', auth, requireRole(['manager', 'admin']), validateDriver, async (req, res) => {
  try {
    const { name, shiftHours, pastWeekHours } = req.body;

    // Check if driver with same name already exists
    const existingDriver = await Driver.findOne({ 
      name: { $regex: new RegExp(`^${name}$`, 'i') },
      isActive: true 
    });

    if (existingDriver) {
      return res.status(400).json({
        success: false,
        message: 'Driver with this name already exists'
      });
    }

    const driver = new Driver({
      name,
      shiftHours,
      pastWeekHours
    });

    // Calculate total work hours
    driver.calculateTotalWorkHours();

    await driver.save();

    res.status(201).json({
      success: true,
      message: 'Driver created successfully',
      data: { driver }
    });
  } catch (error) {
    console.error('Create driver error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating driver'
    });
  }
});

// @route   PUT /api/drivers/:id
// @desc    Update driver
// @access  Private (Manager/Admin)
router.put('/:id', auth, requireRole(['manager', 'admin']), validateObjectId, validateDriver, async (req, res) => {
  try {
    const { name, shiftHours, pastWeekHours } = req.body;

    const driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver not found'
      });
    }

    // Check if name is being changed and if it conflicts
    if (name !== driver.name) {
      const existingDriver = await Driver.findOne({ 
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        isActive: true,
        _id: { $ne: req.params.id }
      });

      if (existingDriver) {
        return res.status(400).json({
          success: false,
          message: 'Driver with this name already exists'
        });
      }
    }

    // Update driver
    driver.name = name;
    driver.shiftHours = shiftHours;
    driver.pastWeekHours = pastWeekHours;
    driver.calculateTotalWorkHours();

    await driver.save();

    res.json({
      success: true,
      message: 'Driver updated successfully',
      data: { driver }
    });
  } catch (error) {
    console.error('Update driver error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating driver'
    });
  }
});

// @route   DELETE /api/drivers/:id
// @desc    Delete driver (soft delete)
// @access  Private (Manager/Admin)
router.delete('/:id', auth, requireRole(['manager', 'admin']), validateObjectId, async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver not found'
      });
    }

    // Soft delete
    driver.isActive = false;
    await driver.save();

    res.json({
      success: true,
      message: 'Driver deleted successfully'
    });
  } catch (error) {
    console.error('Delete driver error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting driver'
    });
  }
});

// @route   GET /api/drivers/stats/overview
// @desc    Get driver statistics
// @access  Private
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const totalDrivers = await Driver.countDocuments({ isActive: true });
    const fatiguedDrivers = await Driver.countDocuments({ 
      isActive: true,
      'pastWeekHours.6': { $gt: 8 }
    });
    
    const avgWorkHours = await Driver.aggregate([
      { $match: { isActive: true } },
      { $project: { totalHours: { $sum: '$pastWeekHours' } } },
      { $group: { _id: null, avgHours: { $avg: '$totalHours' } } }
    ]);

    res.json({
      success: true,
      data: {
        totalDrivers,
        fatiguedDrivers,
        averageWorkHours: avgWorkHours[0]?.avgHours || 0
      }
    });
  } catch (error) {
    console.error('Get driver stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching driver statistics'
    });
  }
});

module.exports = router;
