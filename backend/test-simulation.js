const axios = require('axios');

const testSimulation = async () => {
  try {
    // First, login to get a token
    console.log('Logging in...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'manager@greencart.com',
      password: 'manager123'
    });

    const token = loginResponse.data.data.token;
    console.log('Login successful!');

    // Now run the simulation
    console.log('Running simulation...');
    const simulationResponse = await axios.post('http://localhost:5000/api/simulation/run', {
      availableDrivers: 5,
      routeStartTime: '09:00',
      maxHoursPerDriver: 8
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('Simulation completed successfully!');
    console.log('Results:', JSON.stringify(simulationResponse.data, null, 2));

  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
};

testSimulation();