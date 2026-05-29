import asyncHandler from "express-async-handler";
import Product from "../models/Product.js";
import QuoteRequest from "../models/QuoteRequest.js";
import User from "../models/User.js";
import ContactSubmission from "../models/ContactSubmission.js";

// @desc    Get Admin Dashboard Stats (Cards)
// @route   GET /api/dashboard/stats
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  // اجرای موازی برای سرعت حداکثری
  const [
    totalProducts,
    lowStockProducts,
    totalOrders,
    newOrders,
    totalUsers,
    newMessages,
  ] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ stock_level: { $lt: 50 } }),
    QuoteRequest.countDocuments(),
    QuoteRequest.countDocuments({ status: "new" }),
    User.countDocuments({ role: "user" }),
    ContactSubmission.countDocuments({ status: "new" }),
  ]);

  // محاسبه درآمد کل (فقط سفارشات موفق)
  const revenueAgg = await QuoteRequest.aggregate([
    { $match: { status: { $in: ["accepted", "completed"] } } },
    { $group: { _id: null, total: { $sum: "$quoted_amount" } } },
  ]);
  const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].total : 0;

  // محاسبه میانگین ارزش سفارش
  const avgOrderValue =
    totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  res.json({
    counts: {
      products: totalProducts,
      lowStock: lowStockProducts,
      orders: totalOrders,
      newOrders,
      users: totalUsers,
      messages: newMessages,
    },
    revenue: totalRevenue,
    avgOrderValue, // اضافه شده برای آنالیتیکس
  });
});

// @desc    Get All Analytics Data (Charts)
// @route   GET /api/dashboard/analytics
// @access  Private/Admin
const getAnalyticsData = asyncHandler(async (req, res) => {
  // 1. نمودار فروش ۶ ماه اخیر
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  sixMonthsAgo.setDate(1);

  const monthlySales = await QuoteRequest.aggregate([
    {
      $match: {
        created_date: { $gte: sixMonthsAgo },
        status: { $in: ["accepted", "completed"] },
      },
    },
    {
      $group: {
        _id: {
          month: { $month: "$created_date" },
          year: { $year: "$created_date" },
        },
        sales: { $sum: "$quoted_amount" },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  // پر کردن ماه‌های خالی
  const finalSalesData = [];
  const today = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const monthName = d.toLocaleString("default", { month: "short" });
    const year = d.getFullYear();
    const monthNum = d.getMonth() + 1;

    const found = monthlySales.find(
      (item) => item._id.year === year && item._id.month === monthNum,
    );

    finalSalesData.push({
      month: monthName,
      sales: found ? found.sales : 0,
      orders: found ? found.count : 0,
    });
  }

  // 2. نمودار وضعیت سفارشات
  const orderStatusStats = await QuoteRequest.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);
  const formattedStatus = orderStatusStats.map((item) => ({
    name: item._id
      ? item._id.charAt(0).toUpperCase() + item._id.slice(1)
      : "Unknown",
    value: item.count,
  }));

  // 3. (جدید) محصولات پرفروش - Top Products
  // نکته: چون مدل QuoteRequest شما ساده است و آرایه items ندارد،
  // ما فعلاً بر اساس "نام مشتری" یا "شرکت" گروه‌بندی می‌کنیم تا نمودار خالی نماند.
  // در آینده که مدل سفارش پیشرفته شد، اینجا را به Product ID تغییر می‌دهیم.
  const topProductsRaw = await QuoteRequest.aggregate([
    { $match: { status: { $in: ["accepted", "completed"] } } },
    {
      $group: {
        _id: "$customer_company", // فعلاً بر اساس شرکت مشتری
        revenue: { $sum: "$quoted_amount" },
        count: { $sum: 1 },
      },
    },
    { $sort: { revenue: -1 } },
    { $limit: 5 },
  ]);

  const topProducts = topProductsRaw.map((item) => ({
    name: item._id || "Personal Order",
    revenue: item.revenue,
    count: item.count,
  }));

  // 4. (جدید) دسته‌بندی‌های برتر - Top Categories
  // این مورد نیاز به `lookup` پیچیده دارد. برای سادگی و سرعت فعلاً دیتای استاتیک می‌فرستیم
  // تا زمانی که در مدل QuoteRequest فیلد category ذخیره شود.
  const categoryData = []; // فعلا خالی می‌فرستیم تا ارور ندهد

  res.json({
    salesData: finalSalesData,
    statusData: formattedStatus,
    topProducts,
    categoryData,
  });
});

export { getDashboardStats, getAnalyticsData };
