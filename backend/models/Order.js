const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: {
    type: Number,
    required: [true, 'Order ID is required'],
    unique: true,
    min: [1, 'Order ID must be positive']
  },
  valueRs: {
    type: Number,
    required: [true, 'Order value is required'],
    min: [0, 'Order value cannot be negative']
  },
  routeId: {
    type: Number,
    required: [true, 'Route ID is required'],
    ref: 'Route'
  },
  deliveryTimeMinutes: {
    type: Number,
    required: [true, 'Delivery time is required'],
    min: [0, 'Delivery time cannot be negative']
  },
  assignedDriver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver',
    default: null
  },
  status: {
    type: String,
    enum: ['pending', 'assigned', 'in_transit', 'delivered', 'cancelled'],
    default: 'pending'
  },
  actualDeliveryTime: {
    type: Number,
    default: null
  },
  isOnTime: {
    type: Boolean,
    default: null
  },
  penalties: {
    type: Number,
    default: 0
  },
  bonuses: {
    type: Number,
    default: 0
  },
  fuelCost: {
    type: Number,
    default: 0
  },
  profit: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Calculate order profit
orderSchema.methods.calculateProfit = function(route) {
  let profit = this.valueRs;
  
  // Add high-value bonus (10% for orders > ₹1000 delivered on time)
  if (this.valueRs > 1000 && this.isOnTime) {
    this.bonuses = this.valueRs * 0.1;
    profit += this.bonuses;
  }
  
  // Subtract penalties
  profit -= this.penalties;
  
  // Subtract fuel cost
  profit -= this.fuelCost;
  
  this.profit = profit;
  return profit;
};

// Check if order qualifies for high-value bonus
orderSchema.methods.qualifiesForHighValueBonus = function() {
  return this.valueRs > 1000;
};

module.exports = mongoose.model('Order', orderSchema);
