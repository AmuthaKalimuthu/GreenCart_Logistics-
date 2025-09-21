import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { simulationAPI, driversAPI } from '../services/api';
import { Play, Clock, Users, Route, TrendingUp, DollarSign, CheckCircle, XCircle } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Simulation = () => {
  const [formData, setFormData] = useState({
    availableDrivers: 5,
    routeStartTime: '09:00',
    maxHoursPerDriver: 8
  });
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [availableDriversCount, setAvailableDriversCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAvailableDrivers();
  }, []);

  const fetchAvailableDrivers = async () => {
    try {
      const response = await driversAPI.getStats();
      setAvailableDriversCount(response.data.data.totalDrivers);
      setFormData(prev => ({
        ...prev,
        availableDrivers: Math.min(prev.availableDrivers, response.data.data.totalDrivers)
      }));
    } catch (error) {
      console.error('Error fetching drivers:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'availableDrivers' ? parseInt(value) || 0 : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.availableDrivers > availableDriversCount) {
      toast.error(`Only ${availableDriversCount} drivers available`);
      return;
    }

    try {
      setLoading(true);
      const response = await simulationAPI.run(formData);
      setResults(response.data.data);
      toast.success('Simulation completed successfully!');
    } catch (error) {
      const message = error.response?.data?.message || 'Simulation failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="card">
      <div className="flex items-center">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Delivery Simulation</h1>
        <p className="text-gray-600">Configure and run delivery simulations to optimize operations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Simulation Form */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">Simulation Parameters</h3>
            <p className="text-sm text-gray-600">Configure your simulation settings</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="availableDrivers" className="block text-sm font-medium text-gray-700 mb-2">
                Available Drivers
              </label>
              <input
                type="number"
                id="availableDrivers"
                name="availableDrivers"
                min="1"
                max={availableDriversCount}
                value={formData.availableDrivers}
                onChange={handleChange}
                className="input"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Maximum: {availableDriversCount} drivers available
              </p>
            </div>

            <div>
              <label htmlFor="routeStartTime" className="block text-sm font-medium text-gray-700 mb-2">
                Route Start Time
              </label>
              <input
                type="time"
                id="routeStartTime"
                name="routeStartTime"
                value={formData.routeStartTime}
                onChange={handleChange}
                className="input"
                required
              />
            </div>

            <div>
              <label htmlFor="maxHoursPerDriver" className="block text-sm font-medium text-gray-700 mb-2">
                Max Hours per Driver
              </label>
              <input
                type="number"
                id="maxHoursPerDriver"
                name="maxHoursPerDriver"
                min="1"
                max="24"
                value={formData.maxHoursPerDriver}
                onChange={handleChange}
                className="input"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn btn-primary flex items-center justify-center"
            >
              {loading ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Run Simulation
                </>
              )}
            </button>
          </form>
        </div>

        {/* Company Rules */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">Company Rules</h3>
            <p className="text-sm text-gray-600">Applied business logic</p>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 bg-red-50 rounded-lg border border-red-200">
              <h4 className="font-medium text-red-800 mb-2">Late Delivery Penalty</h4>
              <p className="text-sm text-red-700">
                ₹50 penalty if delivery time exceeds base route time + 10 minutes
              </p>
            </div>

            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <h4 className="font-medium text-yellow-800 mb-2">Driver Fatigue Rule</h4>
              <p className="text-sm text-yellow-700">
                30% speed decrease if driver works more than 8 hours in a day
              </p>
            </div>

            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <h4 className="font-medium text-green-800 mb-2">High-Value Bonus</h4>
              <p className="text-sm text-green-700">
                10% bonus for orders over ₹1000 delivered on time
              </p>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-800 mb-2">Fuel Cost Calculation</h4>
              <p className="text-sm text-blue-700">
                Base: ₹5/km + ₹2/km surcharge for high traffic routes
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      {results && (
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-gray-900">Simulation Results</h3>
              <p className="text-sm text-gray-600">
                Simulation ID: {results.simulationId}
              </p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <StatCard
                title="Total Profit"
                value={`₹${results.results.totalProfit.toLocaleString()}`}
                icon={DollarSign}
                color="bg-green-500"
              />
              <StatCard
                title="Efficiency Score"
                value={`${results.results.efficiencyScore.toFixed(1)}%`}
                icon={TrendingUp}
                color="bg-blue-500"
              />
              <StatCard
                title="On-Time Deliveries"
                value={results.results.onTimeDeliveries}
                icon={CheckCircle}
                color="bg-green-500"
                subtitle={`${results.results.totalDeliveries} total`}
              />
              <StatCard
                title="Late Deliveries"
                value={results.results.lateDeliveries}
                icon={XCircle}
                color="bg-red-500"
                subtitle={`${results.results.totalDeliveries} total`}
              />
            </div>

            {/* Cost Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">Fuel Costs</h4>
                <p className="text-2xl font-bold text-blue-900">
                  ₹{results.results.fuelCostBreakdown.total.toLocaleString()}
                </p>
                <div className="mt-2 text-sm text-blue-700">
                  <p>Low: ₹{results.results.fuelCostBreakdown.byTrafficLevel.Low}</p>
                  <p>Medium: ₹{results.results.fuelCostBreakdown.byTrafficLevel.Medium}</p>
                  <p>High: ₹{results.results.fuelCostBreakdown.byTrafficLevel.High}</p>
                </div>
              </div>

              <div className="p-4 bg-red-50 rounded-lg">
                <h4 className="font-medium text-red-800 mb-2">Penalties</h4>
                <p className="text-2xl font-bold text-red-900">
                  ₹{results.results.penalties.total.toLocaleString()}
                </p>
                <p className="text-sm text-red-700 mt-2">
                  Late Delivery: ₹{results.results.penalties.lateDeliveryPenalties}
                </p>
              </div>

              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="font-medium text-green-800 mb-2">Bonuses</h4>
                <p className="text-2xl font-bold text-green-900">
                  ₹{results.results.bonuses.total.toLocaleString()}
                </p>
                <p className="text-sm text-green-700 mt-2">
                  High-Value: ₹{results.results.bonuses.highValueBonuses}
                </p>
              </div>
            </div>
          </div>

          {/* Driver Utilization */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-gray-900">Driver Utilization</h3>
              <p className="text-sm text-gray-600">Driver performance in this simulation</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Driver</th>
                    <th>Assigned Orders</th>
                    <th>Total Hours</th>
                    <th>Efficiency</th>
                  </tr>
                </thead>
                <tbody>
                  {results.driverUtilization.map((driver, index) => (
                    <tr key={index}>
                      <td className="font-medium">{driver.driverName}</td>
                      <td>{driver.assignedOrders}</td>
                      <td>{driver.totalHours.toFixed(1)}h</td>
                      <td>
                        <span className={`badge ${
                          driver.efficiency >= 1 ? 'badge-success' : 'badge-warning'
                        }`}>
                          {(driver.efficiency * 100).toFixed(0)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between">
            <button
              onClick={() => navigate('/simulation/history')}
              className="btn btn-secondary"
            >
              View History
            </button>
            <button
              onClick={() => setResults(null)}
              className="btn btn-primary"
            >
              Run New Simulation
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Simulation;
