import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/api/auth/login', credentials),
  register: (userData) => api.post('/api/auth/register', userData),
  getMe: () => api.get('/api/auth/me'),
  logout: () => api.post('/api/auth/logout'),
};

// Drivers API
export const driversAPI = {
  getAll: (params) => api.get('/api/drivers', { params }),
  getById: (id) => api.get(`/api/drivers/${id}`),
  create: (data) => api.post('/api/drivers', data),
  update: (id, data) => api.put(`/api/drivers/${id}`, data),
  delete: (id) => api.delete(`/api/drivers/${id}`),
  getStats: () => api.get('/api/drivers/stats/overview'),
};

// Routes API
export const routesAPI = {
  getAll: (params) => api.get('/api/routes', { params }),
  getById: (id) => api.get(`/api/routes/${id}`),
  getByRouteId: (routeId) => api.get(`/api/routes/by-route-id/${routeId}`),
  create: (data) => api.post('/api/routes', data),
  update: (id, data) => api.put(`/api/routes/${id}`, data),
  delete: (id) => api.delete(`/api/routes/${id}`),
  getStats: () => api.get('/api/routes/stats/overview'),
};

// Orders API
export const ordersAPI = {
  getAll: (params) => api.get('/api/orders', { params }),
  getById: (id) => api.get(`/api/orders/${id}`),
  getByOrderId: (orderId) => api.get(`/api/orders/by-order-id/${orderId}`),
  create: (data) => api.post('/api/orders', data),
  update: (id, data) => api.put(`/api/orders/${id}`, data),
  delete: (id) => api.delete(`/api/orders/${id}`),
  getStats: () => api.get('/api/orders/stats/overview'),
};

// Simulation API
export const simulationAPI = {
  run: (data) => api.post('/api/simulation/run', data),
  getHistory: (params) => api.get('/api/simulation/history', { params }),
  getById: (id) => api.get(`/api/simulation/${id}`),
  delete: (id) => api.delete(`/api/simulation/${id}`),
};

// Dashboard API
export const dashboardAPI = {
  getOverview: () => api.get('/api/dashboard/overview'),
  getDeliveryPerformance: () => api.get('/api/dashboard/charts/delivery-performance'),
  getFuelCostBreakdown: () => api.get('/api/dashboard/charts/fuel-cost-breakdown'),
  getDriverUtilization: () => api.get('/api/dashboard/charts/driver-utilization'),
  getSimulationTrends: () => api.get('/api/dashboard/charts/simulation-trends'),
};

export default api;
