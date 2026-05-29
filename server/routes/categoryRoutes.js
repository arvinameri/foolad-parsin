// مسیر فایل: server/routes/categoryRoutes.js
const express = require("express");
const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const { protect, admin } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// روت‌های عمومی
router.get("/", getCategories);
router.get("/:id", getCategory);

// روت‌های ادمین
// اضافه کردن قابلیت آپلود عکس برای دسته‌بندی‌ها
router.post("/", protect, admin, upload.single("image"), createCategory);
router.put("/:id", protect, admin, upload.single("image"), updateCategory);
router.delete("/:id", protect, admin, deleteCategory);

module.exports = router;
