import React, { useState, useEffect } from 'react';
import { routesAPI } from '../services/api';
import { Plus, Edit, Trash2, MapPin, Clock, DollarSign } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Routes = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRoute, setEditingRoute] = useState(null);
  const [formData, setFormData] = useState({
    routeId: '',
    distanceKm: '',
    trafficLevel: 'Low',
    baseTimeMinutes: ''
  });

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    try {
      setLoading(true);
      const response = await routesAPI.getAll();
      setRoutes(response.data.data.routes);
    } catch (error) {
      toast.error('Failed to fetch routes');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const routeData = {
        ...formData,
        routeId: parseInt(formData.routeId),
        distanceKm: parseFloat(formData.distanceKm),
        baseTimeMinutes: parseInt(formData.baseTimeMinutes)
      };

      if (editingRoute) {
        await routesAPI.update(editingRoute._id, routeData);
        toast.success('Route updated successfully');
      } else {
        await routesAPI.create(routeData);
        toast.success('Route created successfully');
      }
      
      setShowModal(false);
      setEditingRoute(null);
      setFormData({
        routeId: '',
        distanceKm: '',
        trafficLevel: 'Low',
        baseTimeMinutes: ''
      });
      fetchRoutes();
    } catch (error) {
      toast.error('Failed to save route');
    }
  };

  const handleEdit = (route) => {
    setEditingRoute(route);
    setFormData({
      routeId: route.routeId.toString(),
      distanceKm: route.distanceKm.toString(),
      trafficLevel: route.trafficLevel,
      baseTimeMinutes: route.baseTimeMinutes.toString()
    });
    setShowModal(true);
  };

  const handleDelete = async (routeId) => {
    if (window.confirm('Are you sure you want to delete this route?')) {
      try {
        await routesAPI.delete(routeId);
        toast.success('Route deleted successfully');
        fetchRoutes();
      } catch (error) {
        toast.error('Failed to delete route');
      }
    }
  };

  const calculateFuelCost = (distance, trafficLevel) => {
    const baseCost = distance * 5;
    const surcharge = trafficLevel === 'High' ? distance * 2 : 0;
    return baseCost + surcharge;
  };

  const getTrafficColor = (level) => {
    switch (level) {
      case 'Low': return 'badge-success';
      case 'Medium': return 'badge-warning';
      case 'High': return 'badge-danger';
      default: return 'badge-info';
    }
  };

  if (loading) {
    return <LoadingSpinner className="h-64" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Routes</h1>
          <p className="text-gray-600">Manage delivery routes and traffic conditions</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn btn-primary flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Route
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-500">
              <MapPin className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Routes</p>
              <p className="text-2xl font-bold text-gray-900">{routes.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-500">
              <MapPin className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Low Traffic</p>
              <p className="text-2xl font-bold text-gray-900">
                {routes.filter(r => r.trafficLevel === 'Low').length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-yellow-500">
              <Clock className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Medium Traffic</p>
              <p className="text-2xl font-bold text-gray-900">
                {routes.filter(r => r.trafficLevel === 'Medium').length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-red-500">
              <DollarSign className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">High Traffic</p>
              <p className="text-2xl font-bold text-gray-900">
                {routes.filter(r => r.trafficLevel === 'High').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Routes Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Route ID</th>
                <th>Distance (km)</th>
                <th>Traffic Level</th>
                <th>Base Time (min)</th>
                <th>Expected Time (min)</th>
                <th>Fuel Cost (₹)</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {routes.map((route) => (
                <tr key={route._id}>
                  <td className="font-medium">Route {route.routeId}</td>
                  <td>{route.distanceKm} km</td>
                  <td>
                    <span className={`badge ${getTrafficColor(route.trafficLevel)}`}>
                      {route.trafficLevel}
                    </span>
                  </td>
                  <td>{route.baseTimeMinutes} min</td>
                  <td>{route.baseTimeMinutes + 10} min</td>
                  <td>₹{calculateFuelCost(route.distanceKm, route.trafficLevel)}</td>
                  <td>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(route)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(route._id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingRoute ? 'Edit Route' : 'Add New Route'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Route ID
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.routeId}
                  onChange={(e) => setFormData({ ...formData, routeId: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Distance (km)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.distanceKm}
                  onChange={(e) => setFormData({ ...formData, distanceKm: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Traffic Level
                </label>
                <select
                  value={formData.trafficLevel}
                  onChange={(e) => setFormData({ ...formData, trafficLevel: e.target.value })}
                  className="input"
                  required
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Base Time (minutes)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.baseTimeMinutes}
                  onChange={(e) => setFormData({ ...formData, baseTimeMinutes: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingRoute(null);
                    setFormData({
                      routeId: '',
                      distanceKm: '',
                      trafficLevel: 'Low',
                      baseTimeMinutes: ''
                    });
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingRoute ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Routes;
