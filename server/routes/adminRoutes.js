import express from "express";
import {
  getPublicSettings,
  getAllSettings,
  updateSettings,
} from "../controllers/adminController.js"; // پسوند .js الزامی است
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

// عمومی: دریافت تنظیمات سایت (مثل لوگو و تلفن برای هدر سایت)
router.get("/settings/public", getPublicSettings);

// ادمین: دریافت کل تنظیمات و ویرایش آن‌ها
router.get("/settings", protect, admin, getAllSettings);
router.put("/settings", protect, admin, updateSettings);

export default router;
