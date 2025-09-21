import React, { useState, useEffect } from 'react';
import { simulationAPI } from '../services/api';
import { History, Play, Trash2, Eye, TrendingUp, DollarSign, Clock, X, CheckCircle, XCircle } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const SimulationHistory = () => {
  const [simulations, setSimulations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSimulation, setSelectedSimulation] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchSimulations();
  }, []);

  const fetchSimulations = async () => {
    try {
      setLoading(true);
      const response = await simulationAPI.getHistory();
      setSimulations(response.data.data.simulations);
    } catch (error) {
      toast.error('Failed to fetch simulation history');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (simulationId) => {
    if (window.confirm('Are you sure you want to delete this simulation?')) {
      try {
        await simulationAPI.delete(simulationId);
        toast.success('Simulation deleted successfully');
        fetchSimulations();
      } catch (error) {
        toast.error('Failed to delete simulation');
      }
    }
  };

  const handleViewDetails = async (simulationId) => {
    try {
      const response = await simulationAPI.getById(simulationId);
      setSelectedSimulation(response.data.data.simulation);
      setShowDetails(true);
    } catch (error) {
      toast.error('Failed to fetch simulation details');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'badge-success';
      case 'running': return 'badge-warning';
      case 'failed': return 'badge-danger';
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
          <h1 className="text-2xl font-bold text-gray-900">Simulation History</h1>
          <p className="text-gray-600">View and manage past simulation results</p>
        </div>
        <div className="flex items-center text-sm text-gray-500">
          <History className="h-4 w-4 mr-2" />
          {simulations.length} simulations
        </div>
      </div>

      {/* Simulations List */}
      <div className="space-y-4">
        {simulations.length > 0 ? (
          simulations.map((simulation) => (
            <div key={simulation._id} className="card">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {simulation.simulationId}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {formatDate(simulation.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <p className="text-sm text-gray-500">Efficiency</p>
                        <p className="font-semibold text-blue-600">
                          {simulation.results?.efficiencyScore?.toFixed(1)}%
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-gray-500">Profit</p>
                        <p className="font-semibold text-green-600">
                          ₹{simulation.results?.totalProfit?.toLocaleString()}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-gray-500">Orders</p>
                        <p className="font-semibold text-gray-900">
                          {simulation.results?.totalDeliveries}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-3 flex items-center space-x-4 text-sm text-gray-600">
                    <span>Drivers: {simulation.inputs.availableDrivers}</span>
                    <span>Start Time: {simulation.inputs.routeStartTime}</span>
                    <span>Max Hours: {simulation.inputs.maxHoursPerDriver}h</span>
                    <span>Execution: {simulation.executionTime}ms</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <span className={`badge ${getStatusColor(simulation.status)}`}>
                    {simulation.status}
                  </span>
                  <button
                    onClick={() => handleViewDetails(simulation._id)}
                    className="text-blue-600 hover:text-blue-800"
                    title="View Details"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(simulation._id)}
                    className="text-red-600 hover:text-red-800"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="card text-center py-12">
            <History className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Simulations Yet</h3>
            <p className="text-gray-600 mb-4">Run your first simulation to see results here</p>
            <button
              onClick={() => window.location.href = '/simulation'}
              className="btn btn-primary flex items-center mx-auto"
            >
              <Play className="h-4 w-4 mr-2" />
              Run Simulation
            </button>
          </div>
        )}
      </div>

      {/* Simulation Details Modal */}
      {showDetails && selectedSimulation && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-gray-900">
                  Simulation Details: {selectedSimulation.simulationId}
                </h3>
                <button
                  onClick={() => setShowDetails(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Input Parameters */}
              <div className="mb-6">
                <h4 className="text-lg font-medium text-gray-900 mb-3">Input Parameters</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">Available Drivers</p>
                    <p className="text-xl font-semibold">{selectedSimulation.inputs.availableDrivers}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">Route Start Time</p>
                    <p className="text-xl font-semibold">{selectedSimulation.inputs.routeStartTime}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">Max Hours per Driver</p>
                    <p className="text-xl font-semibold">{selectedSimulation.inputs.maxHoursPerDriver}h</p>
                  </div>
                </div>
              </div>

              {/* Results */}
              <div className="mb-6">
                <h4 className="text-lg font-medium text-gray-900 mb-3">Results</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center">
                      <DollarSign className="h-5 w-5 text-green-600 mr-2" />
                      <div>
                        <p className="text-sm text-green-600">Total Profit</p>
                        <p className="text-xl font-semibold text-green-900">
                          ₹{selectedSimulation.results.totalProfit.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center">
                      <TrendingUp className="h-5 w-5 text-blue-600 mr-2" />
                      <div>
                        <p className="text-sm text-blue-600">Efficiency Score</p>
                        <p className="text-xl font-semibold text-blue-900">
                          {selectedSimulation.results.efficiencyScore.toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                      <div>
                        <p className="text-sm text-green-600">On-Time Deliveries</p>
                        <p className="text-xl font-semibold text-green-900">
                          {selectedSimulation.results.onTimeDeliveries}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-red-50 rounded-lg">
                    <div className="flex items-center">
                      <XCircle className="h-5 w-5 text-red-600 mr-2" />
                      <div>
                        <p className="text-sm text-red-600">Late Deliveries</p>
                        <p className="text-xl font-semibold text-red-900">
                          {selectedSimulation.results.lateDeliveries}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Driver Utilization */}
              <div className="mb-6">
                <h4 className="text-lg font-medium text-gray-900 mb-3">Driver Utilization</h4>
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
                      {selectedSimulation.driverUtilization.map((driver, index) => (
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

              {/* Cost Breakdown */}
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-3">Cost Breakdown</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-600">Total Fuel Cost</p>
                    <p className="text-xl font-semibold text-blue-900">
                      ₹{selectedSimulation.results.fuelCostBreakdown.total.toLocaleString()}
                    </p>
                  </div>
                  <div className="p-4 bg-red-50 rounded-lg">
                    <p className="text-sm text-red-600">Total Penalties</p>
                    <p className="text-xl font-semibold text-red-900">
                      ₹{selectedSimulation.results.penalties.total.toLocaleString()}
                    </p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <p className="text-sm text-green-600">Total Bonuses</p>
                    <p className="text-xl font-semibold text-green-900">
                      ₹{selectedSimulation.results.bonuses.total.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SimulationHistory;
