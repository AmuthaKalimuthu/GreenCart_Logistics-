const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Driver = require('../models/Driver');
const Route = require('../models/Route');
const Order = require('../models/Order');

// Sample data based on the provided datasets
const driversData = [
  { name: 'Amit', shiftHours: 6, pastWeekHours: [6, 8, 7, 7, 7, 6, 10] },
  { name: 'Priya', shiftHours: 6, pastWeekHours: [10, 9, 6, 6, 6, 7, 7] },
  { name: 'Rohit', shiftHours: 10, pastWeekHours: [10, 6, 10, 7, 10, 9, 7] },
  { name: 'Neha', shiftHours: 9, pastWeekHours: [10, 8, 6, 7, 9, 8, 8] },
  { name: 'Karan', shiftHours: 7, pastWeekHours: [7, 8, 6, 6, 9, 6, 8] },
  { name: 'Sneha', shiftHours: 8, pastWeekHours: [10, 8, 6, 9, 10, 6, 9] },
  { name: 'Vikram', shiftHours: 6, pastWeekHours: [10, 8, 10, 8, 10, 7, 6] },
  { name: 'Anjali', shiftHours: 6, pastWeekHours: [7, 8, 6, 7, 6, 9, 8] },
  { name: 'Manoj', shiftHours: 9, pastWeekHours: [8, 7, 8, 8, 7, 8, 6] },
  { name: 'Pooja', shiftHours: 10, pastWeekHours: [7, 10, 7, 7, 9, 9, 8] }
];

const routesData = [
  { routeId: 1, distanceKm: 25, trafficLevel: 'High', baseTimeMinutes: 125 },
  { routeId: 2, distanceKm: 12, trafficLevel: 'High', baseTimeMinutes: 48 },
  { routeId: 3, distanceKm: 6, trafficLevel: 'Low', baseTimeMinutes: 18 },
  { routeId: 4, distanceKm: 15, trafficLevel: 'Medium', baseTimeMinutes: 60 },
  { routeId: 5, distanceKm: 7, trafficLevel: 'Low', baseTimeMinutes: 35 },
  { routeId: 6, distanceKm: 15, trafficLevel: 'Low', baseTimeMinutes: 75 },
  { routeId: 7, distanceKm: 20, trafficLevel: 'Medium', baseTimeMinutes: 100 },
  { routeId: 8, distanceKm: 19, trafficLevel: 'Low', baseTimeMinutes: 76 },
  { routeId: 9, distanceKm: 9, trafficLevel: 'Low', baseTimeMinutes: 45 },
  { routeId: 10, distanceKm: 22, trafficLevel: 'High', baseTimeMinutes: 88 }
];

const ordersData = [
  { orderId: 1, valueRs: 2594, routeId: 7, deliveryTimeMinutes: 127 },
  { orderId: 2, valueRs: 1835, routeId: 6, deliveryTimeMinutes: 73 },
  { orderId: 3, valueRs: 766, routeId: 9, deliveryTimeMinutes: 66 },
  { orderId: 4, valueRs: 572, routeId: 1, deliveryTimeMinutes: 135 },
  { orderId: 5, valueRs: 826, routeId: 3, deliveryTimeMinutes: 45 },
  { orderId: 6, valueRs: 1943, routeId: 2, deliveryTimeMinutes: 58 },
  { orderId: 7, valueRs: 1234, routeId: 10, deliveryTimeMinutes: 98 },
  { orderId: 8, valueRs: 987, routeId: 5, deliveryTimeMinutes: 60 },
  { orderId: 9, valueRs: 1456, routeId: 4, deliveryTimeMinutes: 70 },
  { orderId: 10, valueRs: 2100, routeId: 8, deliveryTimeMinutes: 86 },
  { orderId: 11, valueRs: 543, routeId: 3, deliveryTimeMinutes: 21 },
  { orderId: 12, valueRs: 1876, routeId: 7, deliveryTimeMinutes: 110 },
  { orderId: 13, valueRs: 2341, routeId: 1, deliveryTimeMinutes: 140 },
  { orderId: 14, valueRs: 678, routeId: 6, deliveryTimeMinutes: 90 },
  { orderId: 15, valueRs: 1234, routeId: 9, deliveryTimeMinutes: 55 },
  { orderId: 16, valueRs: 987, routeId: 2, deliveryTimeMinutes: 58 },
  { orderId: 17, valueRs: 1456, routeId: 10, deliveryTimeMinutes: 103 },
  { orderId: 18, valueRs: 2100, routeId: 4, deliveryTimeMinutes: 70 },
  { orderId: 19, valueRs: 543, routeId: 5, deliveryTimeMinutes: 45 },
  { orderId: 20, valueRs: 1876, routeId: 8, deliveryTimeMinutes: 96 },
  { orderId: 21, valueRs: 2341, routeId: 1, deliveryTimeMinutes: 130 },
  { orderId: 22, valueRs: 678, routeId: 6, deliveryTimeMinutes: 85 },
  { orderId: 23, valueRs: 1234, routeId: 9, deliveryTimeMinutes: 50 },
  { orderId: 24, valueRs: 987, routeId: 2, deliveryTimeMinutes: 55 },
  { orderId: 25, valueRs: 1456, routeId: 10, deliveryTimeMinutes: 100 },
  { orderId: 26, valueRs: 2100, routeId: 4, deliveryTimeMinutes: 75 },
  { orderId: 27, valueRs: 543, routeId: 5, deliveryTimeMinutes: 40 },
  { orderId: 28, valueRs: 1876, routeId: 8, deliveryTimeMinutes: 90 },
  { orderId: 29, valueRs: 2341, routeId: 1, deliveryTimeMinutes: 125 },
  { orderId: 30, valueRs: 678, routeId: 6, deliveryTimeMinutes: 80 },
  { orderId: 31, valueRs: 1234, routeId: 9, deliveryTimeMinutes: 45 },
  { orderId: 32, valueRs: 987, routeId: 2, deliveryTimeMinutes: 50 },
  { orderId: 33, valueRs: 1456, routeId: 10, deliveryTimeMinutes: 95 },
  { orderId: 34, valueRs: 2100, routeId: 4, deliveryTimeMinutes: 70 },
  { orderId: 35, valueRs: 543, routeId: 5, deliveryTimeMinutes: 35 },
  { orderId: 36, valueRs: 1876, routeId: 8, deliveryTimeMinutes: 85 },
  { orderId: 37, valueRs: 2341, routeId: 1, deliveryTimeMinutes: 120 },
  { orderId: 38, valueRs: 678, routeId: 6, deliveryTimeMinutes: 75 },
  { orderId: 39, valueRs: 1234, routeId: 9, deliveryTimeMinutes: 40 },
  { orderId: 40, valueRs: 987, routeId: 2, deliveryTimeMinutes: 45 },
  { orderId: 41, valueRs: 1456, routeId: 10, deliveryTimeMinutes: 90 },
  { orderId: 42, valueRs: 2100, routeId: 4, deliveryTimeMinutes: 65 },
  { orderId: 43, valueRs: 543, routeId: 5, deliveryTimeMinutes: 30 },
  { orderId: 44, valueRs: 1876, routeId: 8, deliveryTimeMinutes: 80 },
  { orderId: 45, valueRs: 2341, routeId: 1, deliveryTimeMinutes: 115 },
  { orderId: 46, valueRs: 678, routeId: 6, deliveryTimeMinutes: 70 },
  { orderId: 47, valueRs: 1234, routeId: 9, deliveryTimeMinutes: 35 },
  { orderId: 48, valueRs: 987, routeId: 2, deliveryTimeMinutes: 40 },
  { orderId: 49, valueRs: 1456, routeId: 10, deliveryTimeMinutes: 85 },
  { orderId: 50, valueRs: 2100, routeId: 4, deliveryTimeMinutes: 60 }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Driver.deleteMany({});
    await Route.deleteMany({});
    await Order.deleteMany({});
    console.log('Cleared existing data');

    // Create default admin user
    const adminUser = new User({
      username: 'admin',
      email: 'admin@greencart.com',
      password: 'admin123',
      role: 'admin'
    });
    await adminUser.save();
    console.log('Created admin user');

    // Create default manager user
    const managerUser = new User({
      username: 'manager',
      email: 'manager@greencart.com',
      password: 'manager123',
      role: 'manager'
    });
    await managerUser.save();
    console.log('Created manager user');

    // Seed drivers
    for (const driverData of driversData) {
      const driver = new Driver(driverData);
      driver.calculateTotalWorkHours();
      await driver.save();
    }
    console.log(`Seeded ${driversData.length} drivers`);

    // Seed routes
    for (const routeData of routesData) {
      const route = new Route(routeData);
      await route.save();
    }
    console.log(`Seeded ${routesData.length} routes`);

    // Seed orders
    for (const orderData of ordersData) {
      const order = new Order(orderData);
      
      // Find the corresponding route
      const route = await Route.findOne({ routeId: orderData.routeId });
      if (route) {
        // Calculate initial metrics
        order.fuelCost = route.calculateFuelCost();
        order.isOnTime = !route.isDeliveryLate(orderData.deliveryTimeMinutes);
        
        if (!order.isOnTime) {
          order.penalties = 50; // Late delivery penalty
        }

        order.calculateProfit(route);
      }
      
      await order.save();
    }
    console.log(`Seeded ${ordersData.length} orders`);

    console.log('Database seeding completed successfully!');
    console.log('\nDefault login credentials:');
    console.log('Admin: admin@greencart.com / admin123');
    console.log('Manager: manager@greencart.com / manager123');

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
