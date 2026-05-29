import express from "express";
import {
  getDashboardStats,
  getAnalyticsData,
} from "../controllers/dashboardController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

// تمام این روت‌ها محافظت شده و مخصوص ادمین هستند
router.get("/stats", protect, admin, getDashboardStats);
router.get("/analytics", protect, admin, getAnalyticsData);

// روت جدید برای سفارشات اخیر (اگر در آینده جداگانه نیاز شد)
// router.get("/recent-orders", protect, admin, getRecentOrders);

export default router;
