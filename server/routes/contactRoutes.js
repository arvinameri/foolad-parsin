// مسیر فایل: server/routes/contactRoutes.js
const express = require("express");
const {
  submitContact,
  getContacts,
  updateContactStatus,
  deleteContact,
  replyToContact,
} = require("../controllers/contactController");
const { protect, admin } = require("../middleware/authMiddleware");

const router = express.Router();

// POST /api/contact — ثبت پیام جدید (عمومی - بدون نیاز به لاگین)
router.post("/", submitContact);

// GET /api/contact — دریافت همه پیام‌ها (فقط ادمین)
router.get("/", protect, admin, getContacts);

// PUT /api/contact/:id/status — تغییر وضعیت پیام (فقط ادمین)
router.put("/:id/status", protect, admin, updateContactStatus);

// POST /api/contact/:id/reply — ارسال پاسخ ایمیلی (فقط ادمین)
router.post("/:id/reply", protect, admin, replyToContact);

// DELETE /api/contact/:id — حذف پیام (فقط ادمین)
router.delete("/:id", protect, admin, deleteContact);

module.exports = router;
