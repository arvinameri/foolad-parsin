import express from "express";
import {
  getPages,
  getPageBySlug,
  createPage,
  updatePage,
  deletePage,
} from "../controllers/pageController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

// ======================================================
// روت‌های ادمین (مدیریت صفحات)
// ======================================================
// دریافت لیست تمام صفحات (پنل ادمین)
router.get("/", protect, admin, getPages);

// ایجاد صفحه جدید
router.post("/", protect, admin, createPage);

// ویرایش صفحه با ID
router.put("/:id", protect, admin, updatePage);

// حذف صفحه با ID
router.delete("/:id", protect, admin, deletePage);

// ======================================================
// روت‌های عمومی (نمایش سایت)
// ======================================================
// دریافت محتوای یک صفحه بر اساس اسلاگ (مثلاً /api/pages/about-us)
// نکته: این خط باید آخر از همه باشد تا با ID ها اشتباه گرفته نشود
router.get("/:slug", getPageBySlug);

export default router;
