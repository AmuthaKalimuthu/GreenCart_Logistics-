const mongoose = require('mongoose');

const simulationSchema = new mongoose.Schema({
  simulationId: {
    type: String,
    unique: true
  },
  inputs: {
    availableDrivers: {
      type: Number,
      required: true,
      min: 1
    },
    routeStartTime: {
      type: String,
      required: true,
      match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
    },
    maxHoursPerDriver: {
      type: Number,
      required: true,
      min: 1,
      max: 24
    }
  },
  results: {
    totalProfit: {
      type: Number,
      default: 0
    },
    efficiencyScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    onTimeDeliveries: {
      type: Number,
      default: 0
    },
    lateDeliveries: {
      type: Number,
      default: 0
    },
    totalDeliveries: {
      type: Number,
      default: 0
    },
    fuelCostBreakdown: {
      total: {
        type: Number,
        default: 0
      },
      byTrafficLevel: {
        Low: { type: Number, default: 0 },
        Medium: { type: Number, default: 0 },
        High: { type: Number, default: 0 }
      }
    },
    penalties: {
      total: {
        type: Number,
        default: 0
      },
      lateDeliveryPenalties: {
        type: Number,
        default: 0
      }
    },
    bonuses: {
      total: {
        type: Number,
        default: 0
      },
      highValueBonuses: {
        type: Number,
        default: 0
      }
    }
  },
  orderAssignments: [{
    orderId: Number,
    driverId: String,
    routeId: Number,
    profit: Number,
    isOnTime: Boolean,
    penalties: Number,
    bonuses: Number,
    fuelCost: Number
  }],
  driverUtilization: [{
    driverId: String,
    driverName: String,
    assignedOrders: Number,
    totalHours: Number,
    efficiency: Number
  }],
  runBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['running', 'completed', 'failed'],
    default: 'running'
  },
  executionTime: {
    type: Number, // in milliseconds
    default: 0
  }
}, {
  timestamps: true
});

// Generate unique simulation ID
simulationSchema.pre('save', function(next) {
  if (!this.simulationId) {
    this.simulationId = `SIM_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  next();
});

// Calculate efficiency score
simulationSchema.methods.calculateEfficiencyScore = function() {
  if (this.results.totalDeliveries === 0) return 0;
  this.results.efficiencyScore = (this.results.onTimeDeliveries / this.results.totalDeliveries) * 100;
  return this.results.efficiencyScore;
};

module.exports = mongoose.model('Simulation', simulationSchema);
