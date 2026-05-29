// server/routes/scraped.js
const express = require("express");
const router = express.Router();
const scrapedController = require("../controllers/scrapedController");

// ============================================
// API Routes for Scraped Data System
// ============================================

// منوی سایت - دریافت ساختار درختی دسته‌بندی‌ها
router.get("/menu", scrapedController.getMenu);

// داده‌های صفحه اصلی
router.get("/home", scrapedController.getHomeData);

// جستجوی محصولات
router.get("/search", scrapedController.searchProducts);

// ============================================
// Page Routes - برای PricePage.jsx
// ============================================

// صفحه قیمت با slug - این endpoint اصلی است که PricePage نیاز دارد
router.get("/page/:slug", scrapedController.getPageData);

// سازگاری با route قدیمی
router.get("/category/:slug", scrapedController.getPageData);

// ============================================
// Additional Routes
// ============================================

// دریافت لیست همه دسته‌بندی‌ها (برای sitemap یا admin)
router.get("/categories", scrapedController.getAllCategories);

// دریافت جدول خاص با ID
router.get("/table/:id", scrapedController.getTableById);

// آمار کلی سیستم
router.get("/stats", scrapedController.getStats);

module.exports = router;
