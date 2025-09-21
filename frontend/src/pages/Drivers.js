import React, { useState, useEffect } from 'react';
import { driversAPI } from '../services/api';
import { Plus, Edit, Trash2, Users, Clock, AlertTriangle } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Drivers = () => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    shiftHours: 8,
    pastWeekHours: [8, 8, 8, 8, 8, 8, 8]
  });

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    try {
      setLoading(true);
      const response = await driversAPI.getAll();
      setDrivers(response.data.data.drivers);
    } catch (error) {
      toast.error('Failed to fetch drivers');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingDriver) {
        await driversAPI.update(editingDriver._id, formData);
        toast.success('Driver updated successfully');
      } else {
        await driversAPI.create(formData);
        toast.success('Driver created successfully');
      }
      
      setShowModal(false);
      setEditingDriver(null);
      setFormData({
        name: '',
        shiftHours: 8,
        pastWeekHours: [8, 8, 8, 8, 8, 8, 8]
      });
      fetchDrivers();
    } catch (error) {
      toast.error('Failed to save driver');
    }
  };

  const handleEdit = (driver) => {
    setEditingDriver(driver);
    setFormData({
      name: driver.name,
      shiftHours: driver.shiftHours,
      pastWeekHours: [...driver.pastWeekHours]
    });
    setShowModal(true);
  };

  const handleDelete = async (driverId) => {
    if (window.confirm('Are you sure you want to delete this driver?')) {
      try {
        await driversAPI.delete(driverId);
        toast.success('Driver deleted successfully');
        fetchDrivers();
      } catch (error) {
        toast.error('Failed to delete driver');
      }
    }
  };

  const handleHourChange = (dayIndex, value) => {
    const newHours = [...formData.pastWeekHours];
    newHours[dayIndex] = parseInt(value) || 0;
    setFormData({ ...formData, pastWeekHours: newHours });
  };

  const getTotalWorkHours = (hours) => {
    return hours.reduce((sum, hour) => sum + hour, 0);
  };

  const isFatigued = (hours) => {
    return hours[6] > 8; // Last day of the week
  };

  const getEfficiencyMultiplier = (hours) => {
    return isFatigued(hours) ? 0.7 : 1.0;
  };

  if (loading) {
    return <LoadingSpinner className="h-64" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Drivers</h1>
          <p className="text-gray-600">Manage driver information and schedules</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn btn-primary flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Driver
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-500">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Drivers</p>
              <p className="text-2xl font-bold text-gray-900">{drivers.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-yellow-500">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Fatigued Drivers</p>
              <p className="text-2xl font-bold text-gray-900">
                {drivers.filter(d => isFatigued(d.pastWeekHours)).length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-500">
              <Clock className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Work Hours</p>
              <p className="text-2xl font-bold text-gray-900">
                {drivers.length > 0 
                  ? (drivers.reduce((sum, d) => sum + getTotalWorkHours(d.pastWeekHours), 0) / drivers.length / 7).toFixed(1)
                  : 0
                }h
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Drivers Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Shift Hours</th>
                <th>Past Week Hours</th>
                <th>Total Hours</th>
                <th>Status</th>
                <th>Efficiency</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((driver) => (
                <tr key={driver._id}>
                  <td className="font-medium">{driver.name}</td>
                  <td>{driver.shiftHours}h</td>
                  <td>
                    <div className="flex space-x-1">
                      {driver.pastWeekHours.map((hour, index) => (
                        <span
                          key={index}
                          className={`text-xs px-2 py-1 rounded ${
                            hour > 8 ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {hour}h
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>{getTotalWorkHours(driver.pastWeekHours)}h</td>
                  <td>
                    <span className={`badge ${
                      isFatigued(driver.pastWeekHours) ? 'badge-warning' : 'badge-success'
                    }`}>
                      {isFatigued(driver.pastWeekHours) ? 'Fatigued' : 'Active'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${
                      getEfficiencyMultiplier(driver.pastWeekHours) >= 1 ? 'badge-success' : 'badge-warning'
                    }`}>
                      {(getEfficiencyMultiplier(driver.pastWeekHours) * 100).toFixed(0)}%
                    </span>
                  </td>
                  <td>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(driver)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(driver._id)}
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
              {editingDriver ? 'Edit Driver' : 'Add New Driver'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Driver Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Shift Hours
                </label>
                <input
                  type="number"
                  min="0"
                  max="24"
                  value={formData.shiftHours}
                  onChange={(e) => setFormData({ ...formData, shiftHours: parseInt(e.target.value) })}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Past Week Hours (7 days)
                </label>
                <div className="grid grid-cols-7 gap-2">
                  {formData.pastWeekHours.map((hour, index) => (
                    <div key={index}>
                      <label className="block text-xs text-gray-500 mb-1">
                        Day {index + 1}
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="24"
                        value={hour}
                        onChange={(e) => handleHourChange(index, e.target.value)}
                        className="input text-center"
                        required
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingDriver(null);
                    setFormData({
                      name: '',
                      shiftHours: 8,
                      pastWeekHours: [8, 8, 8, 8, 8, 8, 8]
                    });
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingDriver ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Drivers;
