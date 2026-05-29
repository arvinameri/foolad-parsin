// مسیر فایل: server/routes/userRoutes.js
import express from "express";
import {
  authUser, // <--- این باید در کنترلر باشد (برای لاگین)
  registerUser, // <--- این باید در کنترلر باشد (برای ثبت نام عمومی)
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getUserProfile, // <--- برای دریافت اطلاعات پروفایل
} from "../controllers/userController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// 1. روت‌های عمومی (Public Routes)
// ==========================================

// لاگین (این خیلی مهم است، بدون این دکمه ورود کار نمی‌کند)
router.post("/login", authUser);

// ثبت نام عمومی (اگر می‌خواهید مردم عادی هم ثبت نام کنند این خط را باز بگذارید)
// اگر این خط باشد، هر کسی می‌تواند اکانت بسازد
router.post("/", registerUser);

// ==========================================
// 2. روت‌های شخصی (Protected Routes)
// ==========================================

// دریافت پروفایل کاربر لاگین شده
router.route("/profile").get(protect, getUserProfile);

// ==========================================
// 3. روت‌های ادمین (Admin Routes)
// ==========================================

// مدیریت کاربران توسط ادمین
router
  .route("/")
  .get(protect, admin, getUsers) // دیدن لیست همه کاربران
  .post(protect, admin, createUser); // ساخت کاربر توسط ادمین (مثلاً کارمند جدید)

router
  .route("/:id")
  .put(protect, admin, updateUser) // ویرایش کاربر
  .delete(protect, admin, deleteUser); // حذف کاربر

export default router;
