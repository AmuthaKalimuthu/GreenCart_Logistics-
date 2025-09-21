const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Driver = require('../models/Driver');
const Route = require('../models/Route');
const Order = require('../models/Order');

describe('Simulation API', () => {
  let token;
  let userId;

  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/greencart_test');
  });

  afterAll(async () => {
    // Clean up and disconnect
    await mongoose.connection.db.dropDatabase();
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    // Clear all collections
    await User.deleteMany({});
    await Driver.deleteMany({});
    await Route.deleteMany({});
    await Order.deleteMany({});

    // Create test user
    const user = new User({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123',
      role: 'manager'
    });
    await user.save();
    userId = user._id;

    // Login and get token
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123'
      });
    token = loginResponse.body.data.token;

    // Create test data
    const drivers = [
      new Driver({ name: 'Driver1', shiftHours: 8, pastWeekHours: [8, 8, 8, 8, 8, 8, 8] }),
      new Driver({ name: 'Driver2', shiftHours: 8, pastWeekHours: [8, 8, 8, 8, 8, 8, 8] })
    ];
    await Driver.insertMany(drivers);

    const routes = [
      new Route({ routeId: 1, distanceKm: 10, trafficLevel: 'Low', baseTimeMinutes: 30 }),
      new Route({ routeId: 2, distanceKm: 20, trafficLevel: 'High', baseTimeMinutes: 60 })
    ];
    await Route.insertMany(routes);

    const orders = [
      new Order({ orderId: 1, valueRs: 1000, routeId: 1, deliveryTimeMinutes: 25 }),
      new Order({ orderId: 2, valueRs: 1500, routeId: 2, deliveryTimeMinutes: 50 }),
      new Order({ orderId: 3, valueRs: 2000, routeId: 1, deliveryTimeMinutes: 35 })
    ];
    await Order.insertMany(orders);
  });

  describe('POST /api/simulation/run', () => {
    it('should run simulation successfully with valid inputs', async () => {
      const simulationInput = {
        availableDrivers: 2,
        routeStartTime: '09:00',
        maxHoursPerDriver: 8
      };

      const response = await request(app)
        .post('/api/simulation/run')
        .set('Authorization', `Bearer ${token}`)
        .send(simulationInput)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.simulationId).toBeDefined();
      expect(response.body.data.results).toBeDefined();
      expect(response.body.data.results.totalProfit).toBeDefined();
      expect(response.body.data.results.efficiencyScore).toBeDefined();
      expect(response.body.data.orderAssignments).toBeDefined();
      expect(response.body.data.driverUtilization).toBeDefined();
    });

    it('should validate simulation inputs', async () => {
      const invalidInput = {
        availableDrivers: 0, // Invalid: should be at least 1
        routeStartTime: '25:00', // Invalid: should be valid time format
        maxHoursPerDriver: 25 // Invalid: should be max 24
      };

      const response = await request(app)
        .post('/api/simulation/run')
        .set('Authorization', `Bearer ${token}`)
        .send(invalidInput)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });

    it('should not allow more drivers than available', async () => {
      const simulationInput = {
        availableDrivers: 5, // More than available drivers (2)
        routeStartTime: '09:00',
        maxHoursPerDriver: 8
      };

      const response = await request(app)
        .post('/api/simulation/run')
        .set('Authorization', `Bearer ${token}`)
        .send(simulationInput)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Only 2 drivers available');
    });

    it('should require authentication', async () => {
      const simulationInput = {
        availableDrivers: 2,
        routeStartTime: '09:00',
        maxHoursPerDriver: 8
      };

      const response = await request(app)
        .post('/api/simulation/run')
        .send(simulationInput)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Access denied');
    });

    it('should apply company rules correctly', async () => {
      const simulationInput = {
        availableDrivers: 2,
        routeStartTime: '09:00',
        maxHoursPerDriver: 8
      };

      const response = await request(app)
        .post('/api/simulation/run')
        .set('Authorization', `Bearer ${token}`)
        .send(simulationInput)
        .expect(200);

      const results = response.body.data.results;
      
      // Check that penalties and bonuses are calculated
      expect(results.penalties.total).toBeGreaterThanOrEqual(0);
      expect(results.bonuses.total).toBeGreaterThanOrEqual(0);
      expect(results.fuelCostBreakdown.total).toBeGreaterThan(0);
      
      // Check efficiency score is between 0 and 100
      expect(results.efficiencyScore).toBeGreaterThanOrEqual(0);
      expect(results.efficiencyScore).toBeLessThanOrEqual(100);
    });
  });

  describe('GET /api/simulation/history', () => {
    it('should get simulation history for authenticated user', async () => {
      // First run a simulation
      await request(app)
        .post('/api/simulation/run')
        .set('Authorization', `Bearer ${token}`)
        .send({
          availableDrivers: 2,
          routeStartTime: '09:00',
          maxHoursPerDriver: 8
        });

      const response = await request(app)
        .get('/api/simulation/history')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.simulations).toBeDefined();
      expect(response.body.data.simulations.length).toBeGreaterThan(0);
      expect(response.body.data.pagination).toBeDefined();
    });

    it('should require authentication for simulation history', async () => {
      const response = await request(app)
        .get('/api/simulation/history')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Access denied');
    });
  });
});
