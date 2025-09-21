import React, { useState, useEffect } from 'react';
import { ordersAPI } from '../services/api';
import { Plus, Edit, Trash2, Package, DollarSign, Clock, CheckCircle, XCircle } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [formData, setFormData] = useState({
    orderId: '',
    valueRs: '',
    routeId: '',
    deliveryTimeMinutes: ''
  });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await ordersAPI.getAll();
      setOrders(response.data.data.orders);
    } catch (error) {
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const orderData = {
        ...formData,
        orderId: parseInt(formData.orderId),
        valueRs: parseFloat(formData.valueRs),
        routeId: parseInt(formData.routeId),
        deliveryTimeMinutes: parseInt(formData.deliveryTimeMinutes)
      };

      if (editingOrder) {
        await ordersAPI.update(editingOrder._id, orderData);
        toast.success('Order updated successfully');
      } else {
        await ordersAPI.create(orderData);
        toast.success('Order created successfully');
      }
      
      setShowModal(false);
      setEditingOrder(null);
      setFormData({
        orderId: '',
        valueRs: '',
        routeId: '',
        deliveryTimeMinutes: ''
      });
      fetchOrders();
    } catch (error) {
      toast.error('Failed to save order');
    }
  };

  const handleEdit = (order) => {
    setEditingOrder(order);
    setFormData({
      orderId: order.orderId.toString(),
      valueRs: order.valueRs.toString(),
      routeId: order.routeId.toString(),
      deliveryTimeMinutes: order.deliveryTimeMinutes.toString()
    });
    setShowModal(true);
  };

  const handleDelete = async (orderId) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      try {
        await ordersAPI.delete(orderId);
        toast.success('Order deleted successfully');
        fetchOrders();
      } catch (error) {
        toast.error('Failed to delete order');
      }
    }
  };

  const getStatusColor = (isOnTime) => {
    return isOnTime ? 'badge-success' : 'badge-danger';
  };

  const getStatusIcon = (isOnTime) => {
    return isOnTime ? CheckCircle : XCircle;
  };

  if (loading) {
    return <LoadingSpinner className="h-64" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-gray-600">Manage delivery orders and tracking</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn btn-primary flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Order
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-500">
              <Package className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-500">
              <CheckCircle className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">On Time</p>
              <p className="text-2xl font-bold text-gray-900">
                {orders.filter(o => o.isOnTime).length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-red-500">
              <XCircle className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Late</p>
              <p className="text-2xl font-bold text-gray-900">
                {orders.filter(o => !o.isOnTime).length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-500">
              <DollarSign className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Value</p>
              <p className="text-2xl font-bold text-gray-900">
                ₹{orders.reduce((sum, o) => sum + o.valueRs, 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Value (₹)</th>
                <th>Route</th>
                <th>Delivery Time</th>
                <th>Status</th>
                <th>Profit (₹)</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const StatusIcon = getStatusIcon(order.isOnTime);
                return (
                  <tr key={order._id}>
                    <td className="font-medium">#{order.orderId}</td>
                    <td>₹{order.valueRs.toLocaleString()}</td>
                    <td>Route {order.routeId}</td>
                    <td>{order.deliveryTimeMinutes} min</td>
                    <td>
                      <span className={`badge ${getStatusColor(order.isOnTime)} flex items-center w-fit`}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {order.isOnTime ? 'On Time' : 'Late'}
                      </span>
                    </td>
                    <td>₹{order.profit.toLocaleString()}</td>
                    <td>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(order)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(order._id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingOrder ? 'Edit Order' : 'Add New Order'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Order ID
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.orderId}
                  onChange={(e) => setFormData({ ...formData, orderId: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Value (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.valueRs}
                  onChange={(e) => setFormData({ ...formData, valueRs: e.target.value })}
                  className="input"
                  required
                />
              </div>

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
                  Delivery Time (minutes)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.deliveryTimeMinutes}
                  onChange={(e) => setFormData({ ...formData, deliveryTimeMinutes: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingOrder(null);
                    setFormData({
                      orderId: '',
                      valueRs: '',
                      routeId: '',
                      deliveryTimeMinutes: ''
                    });
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingOrder ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
