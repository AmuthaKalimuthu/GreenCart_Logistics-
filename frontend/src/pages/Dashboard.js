import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  Clock,
  DollarSign,
  Users,
  Route,
  Package,
  Play,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { dashboardAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await dashboardAPI.getOverview();
      setDashboardData(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner className="h-64" />;
  }

  if (!dashboardData) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Failed to load dashboard data</p>
      </div>
    );
  }

  const { overview, kpis, costs, trafficDistribution, recentSimulations } = dashboardData;

  // Chart data for delivery performance
  const deliveryPerformanceData = {
    labels: ['On Time', 'Late'],
    datasets: [
      {
        data: [kpis.onTimeDeliveries, kpis.lateDeliveries],
        backgroundColor: ['#22c55e', '#ef4444'],
        borderWidth: 0,
      },
    ],
  };

  // Chart data for fuel cost breakdown
  const fuelCostData = {
    labels: trafficDistribution.map(item => item._id),
    datasets: [
      {
        label: 'Fuel Cost (₹)',
        data: trafficDistribution.map(item => item.count * 50), // Approximate cost
        backgroundColor: ['#3b82f6', '#f59e0b', '#ef4444'],
        borderWidth: 0,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  };

  const StatCard = ({ title, value, icon: Icon, color, trend, subtitle }) => (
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome to GreenCart Logistics</p>
        </div>
        <button
          onClick={() => navigate('/simulation')}
          className="btn btn-primary flex items-center"
        >
          <Play className="h-4 w-4 mr-2" />
          Run Simulation
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Profit"
          value={`₹${kpis.totalProfit.toLocaleString()}`}
          icon={DollarSign}
          color="bg-green-500"
          subtitle="All time"
        />
        <StatCard
          title="Efficiency Score"
          value={`${kpis.efficiencyScore.toFixed(1)}%`}
          icon={TrendingUp}
          color="bg-blue-500"
          subtitle="On-time deliveries"
        />
        <StatCard
          title="Total Orders"
          value={overview.totalOrders.toLocaleString()}
          icon={Package}
          color="bg-purple-500"
          subtitle="All orders"
        />
        <StatCard
          title="Active Drivers"
          value={overview.totalDrivers}
          icon={Users}
          color="bg-orange-500"
          subtitle={`${overview.fatiguedDrivers} fatigued`}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Delivery Performance */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">Delivery Performance</h3>
            <p className="text-sm text-gray-600">On-time vs Late Deliveries</p>
          </div>
          <div className="h-64">
            <Doughnut data={deliveryPerformanceData} options={chartOptions} />
          </div>
          <div className="mt-4 flex justify-center space-x-6">
            <div className="flex items-center">
              <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
              <span className="text-sm text-gray-600">
                On Time: {kpis.onTimeDeliveries}
              </span>
            </div>
            <div className="flex items-center">
              <XCircle className="h-4 w-4 text-red-500 mr-2" />
              <span className="text-sm text-gray-600">
                Late: {kpis.lateDeliveries}
              </span>
            </div>
          </div>
        </div>

        {/* Fuel Cost Breakdown */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">Fuel Cost by Traffic Level</h3>
            <p className="text-sm text-gray-600">Distribution across traffic conditions</p>
          </div>
          <div className="h-64">
            <Bar data={fuelCostData} options={chartOptions} />
          </div>
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              Total Fuel Cost: <span className="font-semibold">₹{costs.totalFuelCost.toLocaleString()}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Cost Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Fuel Cost</p>
              <p className="text-2xl font-bold text-gray-900">₹{costs.totalFuelCost.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Penalties</p>
              <p className="text-2xl font-bold text-gray-900">₹{costs.totalPenalties.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Bonuses</p>
              <p className="text-2xl font-bold text-gray-900">₹{costs.totalBonuses.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Simulations */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-gray-900">Recent Simulations</h3>
          <p className="text-sm text-gray-600">Latest simulation results</p>
        </div>
        {recentSimulations.length > 0 ? (
          <div className="space-y-4">
            {recentSimulations.map((simulation) => (
              <div key={simulation._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{simulation.simulationId}</p>
                  <p className="text-sm text-gray-600">
                    {new Date(simulation.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {simulation.results?.efficiencyScore?.toFixed(1)}% Efficiency
                  </p>
                  <p className="text-sm text-gray-600">
                    ₹{simulation.results?.totalProfit?.toLocaleString()} Profit
                  </p>
                </div>
                <div className="ml-4">
                  <span className={`badge ${
                    simulation.status === 'completed' ? 'badge-success' : 'badge-warning'
                  }`}>
                    {simulation.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Play className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No simulations yet</p>
            <button
              onClick={() => navigate('/simulation')}
              className="btn btn-primary mt-4"
            >
              Run Your First Simulation
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
