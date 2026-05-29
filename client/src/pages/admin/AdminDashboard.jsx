import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingCart,
  Package,
  DollarSign,
  Users,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { getStats, getAnalytics } from "../../api/dashboard";

// رنگ‌بندی نمودارها
const COLORS = ["#3b82f6", "#f59e0b", "#10b981", "#6366f1", "#ef4444"];

// رنگ‌بندی وضعیت سفارشات
const statusColors = {
  new: "bg-blue-100 text-blue-700",
  quoted: "bg-yellow-100 text-yellow-700",
  accepted: "bg-green-100 text-green-700",
  completed: "bg-purple-100 text-purple-700",
  rejected: "bg-red-100 text-red-700",
  cancelled: "bg-gray-100 text-gray-700",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // دریافت همزمان آمار و تحلیل‌ها برای سرعت بیشتر
        const [statsRes, analyticsRes] = await Promise.all([
          getStats(),
          getAnalytics(),
        ]);

        console.log("📊 Dashboard Data Loaded:", { statsRes, analyticsRes });

        setStats(statsRes);
        // اطمینان از اینکه آرایه خالی نیست تا نمودار ارور ندهد
        setChartData(analyticsRes?.salesData || []);
        setPieData(analyticsRes?.statusData || []);
      } catch (err) {
        console.error("Dashboard Load Error:", err);
        setError(
          "خطا در بارگذاری اطلاعات داشبورد. لطفاً اتصال سرور را بررسی کنید.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-3" />
          <p className="text-slate-600">در حال بارگذاری داشبورد...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="font-semibold text-red-900">خطا</h3>
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  // داده‌های کارت‌های آمار (با بررسی وجود داده برای جلوگیری از کرش)
  const statCards = [
    {
      title: "Total Orders",
      value: stats?.counts?.orders || 0,
      change: "+12%", // این عدد می‌تواند داینامیک شود
      trend: "up",
      icon: ShoppingCart,
      color: "bg-blue-500",
    },
    {
      title: "Total Revenue",
      value: `$${(stats?.revenue || 0).toLocaleString()}`,
      change: "+8%",
      trend: "up",
      icon: DollarSign,
      color: "bg-green-500",
    },
    {
      title: "New Users",
      value: stats?.counts?.users || 0,
      change: "+15%",
      trend: "up",
      icon: Users,
      color: "bg-purple-500",
    },
    {
      title: "Low Stock Items",
      value: stats?.counts?.lowStock || 0,
      change: "Alert",
      trend: "down",
      icon: Package,
      color: "bg-orange-500",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden p-6 flex items-start justify-between hover:shadow-md transition-shadow"
          >
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">
                {stat.title}
              </p>
              <h3 className="text-2xl font-bold text-slate-900">
                {stat.value}
              </h3>
              <div
                className={`flex items-center gap-1 mt-2 text-sm ${stat.trend === "up" ? "text-green-600" : "text-red-600"}`}
              >
                {stat.trend === "up" ? (
                  <ArrowUpRight className="h-4 w-4" />
                ) : (
                  <ArrowDownRight className="h-4 w-4" />
                )}
                <span>{stat.change}</span>
              </div>
            </div>
            <div
              className={`${stat.color} p-3 rounded-xl shadow-lg shadow-opacity-20`}
            >
              <stat.icon className="h-6 w-6 text-white" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Overview Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6">
            Sales Overview (Last 6 Months)
          </h3>
          <div className="h-80 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#f1f5f9"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    stroke="#94a3b8"
                    axisLine={false}
                    tickLine={false}
                    dy={10}
                  />
                  <YAxis stroke="#94a3b8" axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    dot={{
                      fill: "#3b82f6",
                      strokeWidth: 2,
                      r: 4,
                      stroke: "#fff",
                    }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                No sales data available
              </div>
            )}
          </div>
        </div>

        {/* Status Pie Chart */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6">
            Orders by Status
          </h3>
          <div className="h-64 relative w-full">
            {pieData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center text */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span className="text-2xl font-bold text-slate-700">
                    {stats?.counts?.orders || 0}
                  </span>
                </div>
              </>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                No status data available
              </div>
            )}
          </div>

          {/* Color Legend */}
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {pieData.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{
                    backgroundColor: COLORS[index % COLORS.length],
                  }}
                />
                <span className="text-sm text-slate-600">
                  {item.name} ({item.value})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders Table */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-800">Recent Orders</h3>
            <Link
              to="/admin/orders"
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              View All
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {stats?.recentOrders?.length > 0 ? (
              stats.recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500">
                      <ShoppingCart size={20} />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">
                        {order.customer_name}
                      </p>
                      <p className="text-sm text-slate-500">
                        {order.customer_company || "Personal"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        statusColors[order.status] ||
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {order.status ? order.status.toUpperCase() : "UNKNOWN"}
                    </span>
                    <p className="text-xs text-slate-400 mt-1">
                      {order.created_date
                        ? new Date(order.created_date).toLocaleDateString()
                        : "-"}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-slate-500">
                No orders found yet.
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4">
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <Link
              to="/admin/products"
              className="p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors text-center group"
            >
              <Package className="h-8 w-8 text-blue-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-semibold text-slate-700">
                Add Product
              </span>
            </Link>
            <Link
              to="/admin/orders"
              className="p-4 bg-green-50 rounded-xl hover:bg-green-100 transition-colors text-center group"
            >
              <ShoppingCart className="h-8 w-8 text-green-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-semibold text-slate-700">
                View Orders
              </span>
            </Link>
            <Link
              to="/admin/users"
              className="p-4 bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors text-center group"
            >
              <Users className="h-8 w-8 text-purple-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-semibold text-slate-700">
                Users
              </span>
            </Link>
            <Link
              to="/admin/analytics" // مطمئن شوید این روت را دارید، اگر ندارید به داشبورد لینک کنید
              className="p-4 bg-orange-50 rounded-xl hover:bg-orange-100 transition-colors text-center group"
            >
              <TrendingUp className="h-8 w-8 text-orange-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-semibold text-slate-700">
                Analytics
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
