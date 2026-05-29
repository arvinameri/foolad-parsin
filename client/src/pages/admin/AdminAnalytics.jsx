import React, { useEffect, useState } from "react";
import {
  ShoppingCart,
  DollarSign,
  Users,
  TrendingUp,
  Download,
  Calendar,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import client from "../../api/axios"; // استفاده از کلاینت مرکزی اکسایوس

// رنگ‌بندی نمودارها
const COLORS = [
  "#3b82f6",
  "#f59e0b",
  "#10b981",
  "#6366f1",
  "#ef4444",
  "#8b5cf6",
];

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // دریافت اطلاعات واقعی از سرور
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError(null);

        // دریافت همزمان اطلاعات از دو اندپوینت
        const [analyticsRes, statsRes] = await Promise.all([
          client.get("/dashboard/analytics"), // نمودارها
          client.get("/dashboard/stats"), // اعداد کلی
        ]);

        setData({
          analytics: analyticsRes.data,
          stats: statsRes.data,
        });
      } catch (err) {
        console.error("Analytics Load Error:", err);
        setError(
          "خطا در بارگذاری داده‌های تحلیلی. لطفاً اتصال سرور را بررسی کنید.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-3" />
          <p className="text-slate-600">در حال بارگذاری تحلیل‌ها...</p>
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

  // استخراج داده‌ها از پاسخ سرور (با مقادیر پیش‌فرض برای جلوگیری از کرش)
  const salesData = data?.analytics?.salesData || [];
  const statusData = data?.analytics?.statusData || [];
  const counts = data?.stats?.counts || {};
  const totalRevenue = data?.stats?.revenue || 0;

  // محاسبه میانگین ارزش سفارش (Total Revenue / Total Orders)
  const avgOrderValue =
    counts.orders > 0 ? Math.round(totalRevenue / counts.orders) : 0;

  // نکته: اگر دیتای دسته‌بندی و کشور هنوز در بک‌ند پیاده نشده، آرایه خالی می‌گذاریم
  // تا نمودار خالی نشان دهد (به جای دیتای الکی)
  const categoryData = data?.analytics?.categoryData || [];
  const topProducts = data?.analytics?.topProducts || [];

  // کارت‌های آمار بالای صفحه
  const statsCards = [
    {
      title: "Total Orders",
      value: counts.orders || 0,
      change: "Live", // چون دیتای مقایسه‌ای نداریم، وضعیت زنده را نمایش می‌دهیم
      icon: ShoppingCart,
      color: "bg-blue-500",
    },
    {
      title: "Total Revenue",
      value: `$${totalRevenue.toLocaleString()}`,
      change: "Live",
      icon: DollarSign,
      color: "bg-green-500",
    },
    {
      title: "Avg Order Value",
      value: `$${avgOrderValue.toLocaleString()}`,
      change: "Calc",
      icon: TrendingUp,
      color: "bg-purple-500",
    },
    {
      title: "Total Users",
      value: counts.users || 0,
      change: "Live",
      icon: Users,
      color: "bg-orange-500",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Analytics & Reports
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            بررسی عملکرد و هوش تجاری کسب‌وکار
          </p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-slate-700 font-medium">
            <Calendar className="h-4 w-4" />
            Last 6 Months
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-slate-700">
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 mb-1">{stat.title}</p>
                <h3 className="text-2xl font-bold text-slate-900">
                  {stat.value}
                </h3>
                <p className="text-sm text-green-600 mt-1">{stat.change}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-xl shadow-sm`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row 1: Sales & Orders Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6">
            Revenue Trend (Last 6 Months)
          </h3>
          <div className="h-80">
            {salesData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#f1f5f9"
                    vertical={false}
                  />
                  <XAxis dataKey="month" stroke="#94a3b8" axisLine={false} />
                  <YAxis stroke="#94a3b8" axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "white",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                    }}
                    formatter={(value) => [
                      `$${value.toLocaleString()}`,
                      "Revenue",
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="#1F4788"
                    strokeWidth={3}
                    dot={{
                      fill: "#1F4788",
                      strokeWidth: 2,
                      r: 4,
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">
                داده‌ای برای نمایش وجود ندارد
              </div>
            )}
          </div>
        </div>

        {/* Orders by Status */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6">
            Orders by Status
          </h3>
          <div className="h-80">
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [value, "Orders"]} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">
                هنوز سفارشی ثبت نشده است
              </div>
            )}
          </div>
          {/* Legend */}
          <div className="flex flex-wrap justify-center gap-4 mt-4">
            {statusData.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-sm text-slate-600">
                  {item.name} ({item.value})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2: Top Products & Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Categories Chart */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6">
            Top Categories (by Revenue)
          </h3>
          <div className="h-80">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical">
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#f1f5f9"
                    vertical={false}
                  />
                  <XAxis type="number" stroke="#94a3b8" axisLine={false} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    stroke="#94a3b8"
                    width={100}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "white",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                    }}
                    formatter={(value) => [
                      `$${value.toLocaleString()}`,
                      "Revenue",
                    ]}
                  />
                  <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">
                داده‌ای موجود نیست (نیاز به ثبت سفارش با محصول دسته‌بندی شده)
              </div>
            )}
          </div>
        </div>

        {/* Top Performing Products List */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6">
            Top Performing Products
          </h3>
          <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
            {topProducts.length > 0 ? (
              topProducts.map((product, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-8 h-8 bg-[#1F4788] text-white rounded-lg flex items-center justify-center font-bold text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 truncate">
                        {product.name}
                      </p>
                      <p className="text-sm text-slate-500">
                        {product.count} orders
                      </p>
                    </div>
                  </div>
                  <p className="font-bold text-[#1F4788] ml-4">
                    ${(product.revenue || 0).toLocaleString()}
                  </p>
                </div>
              ))
            ) : (
              <div className="flex h-40 items-center justify-center text-slate-400">
                محصول پرفروشی یافت نشد
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
