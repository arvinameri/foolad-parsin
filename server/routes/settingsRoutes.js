import express from "express";
import {
  getSettings,
  updateSettings,
  uploadLogo,
} from "../controllers/settingsController.js";
import { protect, admin } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// دریافت تنظیمات (می‌تواند عمومی باشد تا هدر/فوتر سایت بخواند)
router.get("/", getSettings);

// بروزرسانی تنظیمات (فقط ادمین)
router.put("/", protect, admin, updateSettings);

// آپلود لوگو (فقط ادمین + میدل‌ویر آپلود)
router.post("/upload-logo", protect, admin, upload.single("logo"), uploadLogo);

export default router;
