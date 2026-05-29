// server/routes/translationRoutes.js
const express = require("express");
const router = express.Router();

// ─── وارد کردن فایل‌های ترجمه سرور ───
const slugTranslations = require("../i18n/slugs");
const columnTranslations = require("../i18n/columns");
const categoryTranslations = require("../i18n/categories");

/**
 * GET /api/translations?lang=fa
 * برگرداندن ترجمه‌های slugs، columns و categories بر اساس زبان
 */
router.get("/", (req, res) => {
  try {
    const lang = req.query.lang || "fa";
    const validLangs = ["fa", "en", "ar"];
    const safeLang = validLangs.includes(lang) ? lang : "fa";

    // ترجمه اسلاگ‌ها
    const translatedSlugs = {};
    if (slugTranslations && typeof slugTranslations === "object") {
      Object.keys(slugTranslations).forEach((key) => {
        const entry = slugTranslations[key];
        if (entry && typeof entry === "object") {
          translatedSlugs[key] = entry[safeLang] || entry.fa || key;
        } else {
          translatedSlugs[key] = key;
        }
      });
    }

    // ترجمه ستون‌ها
    const translatedColumns = {};
    if (columnTranslations && typeof columnTranslations === "object") {
      Object.keys(columnTranslations).forEach((key) => {
        const entry = columnTranslations[key];
        if (entry && typeof entry === "object") {
          translatedColumns[key] = entry[safeLang] || entry.fa || key;
        } else {
          translatedColumns[key] = key;
        }
      });
    }

    // ترجمه دسته‌بندی‌ها
    const translatedCategories = {};
    if (categoryTranslations && typeof categoryTranslations === "object") {
      Object.keys(categoryTranslations).forEach((key) => {
        const entry = categoryTranslations[key];
        if (entry && typeof entry === "object") {
          translatedCategories[key] = entry[safeLang] || entry.fa || key;
        } else {
          translatedCategories[key] = key;
        }
      });
    }

    res.json({
      success: true,
      lang: safeLang,
      slugs: translatedSlugs,
      columns: translatedColumns,
      categories: translatedCategories,
    });
  } catch (error) {
    console.error("Translation API error:", error);
    res.status(500).json({
      success: false,
      message: "Error loading translations",
    });
  }
});

module.exports = router;
