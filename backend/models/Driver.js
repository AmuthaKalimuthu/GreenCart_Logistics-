const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Driver name is required'],
    trim: true,
    maxlength: [50, 'Driver name cannot exceed 50 characters']
  },
  shiftHours: {
    type: Number,
    required: [true, 'Shift hours is required'],
    min: [0, 'Shift hours cannot be negative'],
    max: [24, 'Shift hours cannot exceed 24']
  },
  pastWeekHours: {
    type: [Number],
    required: [true, 'Past week hours is required'],
    validate: {
      validator: function(hours) {
        return hours.length === 7 && hours.every(h => h >= 0 && h <= 24);
      },
      message: 'Past week hours must contain exactly 7 values between 0 and 24'
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  totalWorkHours: {
    type: Number,
    default: 0
  },
  fatigueLevel: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  }
}, {
  timestamps: true
});

// Calculate total work hours from past week
driverSchema.methods.calculateTotalWorkHours = function() {
  this.totalWorkHours = this.pastWeekHours.reduce((sum, hours) => sum + hours, 0);
  return this.totalWorkHours;
};

// Check if driver is fatigued (worked more than 8 hours yesterday)
driverSchema.methods.isFatigued = function() {
  const yesterdayHours = this.pastWeekHours[6]; // Last day of the week
  return yesterdayHours > 8;
};

// Get efficiency multiplier based on fatigue
driverSchema.methods.getEfficiencyMultiplier = function() {
  return this.isFatigued() ? 0.7 : 1.0; // 30% reduction if fatigued
};

module.exports = mongoose.model('Driver', driverSchema);
