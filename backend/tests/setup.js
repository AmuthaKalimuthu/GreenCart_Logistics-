// Test setup file
const mongoose = require('mongoose');

// Set test environment
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret';

// Global test timeout
jest.setTimeout(30000);

// Setup and teardown
beforeAll(async () => {
  // Connect to test database
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/greencart_test';
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  // Clean up and disconnect
  await mongoose.connection.db.dropDatabase();
  await mongoose.disconnect();
});
