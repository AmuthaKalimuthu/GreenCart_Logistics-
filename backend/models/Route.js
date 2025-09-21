const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema({
  routeId: {
    type: Number,
    required: [true, 'Route ID is required'],
    unique: true,
    min: [1, 'Route ID must be positive']
  },
  distanceKm: {
    type: Number,
    required: [true, 'Distance is required'],
    min: [0, 'Distance cannot be negative']
  },
  trafficLevel: {
    type: String,
    required: [true, 'Traffic level is required'],
    enum: {
      values: ['Low', 'Medium', 'High'],
      message: 'Traffic level must be Low, Medium, or High'
    }
  },
  baseTimeMinutes: {
    type: Number,
    required: [true, 'Base time is required'],
    min: [0, 'Base time cannot be negative']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Calculate fuel cost based on distance and traffic
routeSchema.methods.calculateFuelCost = function() {
  const baseCost = this.distanceKm * 5; // ₹5 per km
  const trafficSurcharge = this.trafficLevel === 'High' ? this.distanceKm * 2 : 0; // ₹2 per km for high traffic
  return baseCost + trafficSurcharge;
};

// Get expected delivery time with buffer
routeSchema.methods.getExpectedDeliveryTime = function() {
  return this.baseTimeMinutes + 10; // 10 minutes buffer
};

// Check if delivery is late
routeSchema.methods.isDeliveryLate = function(actualDeliveryTime) {
  return actualDeliveryTime > this.getExpectedDeliveryTime();
};

module.exports = mongoose.model('Route', routeSchema);
