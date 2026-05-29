// مسیر فایل: client/src/api/dashboard.js
import client from "./axios";

/**
 * دریافت آمارهای کلی داشبورد (Cards)
 * شامل: تعداد سفارشات، درآمد، کاربران، محصولات کم‌موجودی
 * مسیر: GET /api/dashboard/stats
 */
export const getStats = async () => {
  try {
    const response = await client.get("/dashboard/stats");
    return response.data;
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    throw error;
  }
};

/**
 * دریافت داده‌های نموداری و تحلیلی (Charts)
 * شامل: فروش ماهانه، وضعیت سفارشات، محصولات پرفروش
 * مسیر: GET /api/dashboard/analytics
 */
export const getAnalytics = async () => {
  try {
    const response = await client.get("/dashboard/analytics");
    return response.data;
  } catch (error) {
    console.error("Error fetching analytics data:", error);
    throw error;
  }
};

// نکته: تابع getRecentOrders حذف شد چون در dashboardRoutes.js چنین روتی نساختیم.
// لیست سفارشات اخیر معمولاً در همان getAnalytics (بخش topProducts) یا از طریق api/orders گرفته می‌شود.

export default {
  getStats,
  getAnalytics,
};
