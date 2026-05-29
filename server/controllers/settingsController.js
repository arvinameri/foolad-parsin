// مسیر فایل: server/controllers/settingsController.js
import asyncHandler from "express-async-handler";
import SiteSettings from "../models/SiteSettings.js";

// @desc    Get site settings
// @route   GET /api/settings
// @access  Public (یا Private بسته به نیاز، معمولاً برخی فیلدها پابلیک هستند)
const getSettings = asyncHandler(async (req, res) => {
  // تلاش برای پیدا کردن اولین (و تنها) داکیومنت تنظیمات
  let settings = await SiteSettings.findOne();

  // اگر هنوز تنظیماتی ساخته نشده، یک نمونه پیش‌فرض بساز
  if (!settings) {
    settings = await SiteSettings.create({
      companyName: "Foolad Company",
    });
  }

  res.json(settings);
});

// @desc    Update site settings
// @route   PUT /api/settings
// @access  Private/Admin
const updateSettings = asyncHandler(async (req, res) => {
  let settings = await SiteSettings.findOne();

  if (!settings) {
    // اگر وجود نداشت بساز (محض احتیاط)
    settings = await SiteSettings.create(req.body);
  } else {
    // اگر وجود داشت آپدیت کن
    // متد set فیلدهای جدید را روی داکیومنت موجود می‌ریزد
    settings.set(req.body);
    await settings.save();
  }

  res.json(settings);
});

// @desc    Upload Logo
// @route   POST /api/settings/upload-logo
// @access  Private/Admin
const uploadLogo = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("No file uploaded");
  }

  // مسیر فایل ذخیره شده (اصلاح اسلش‌ها برای ویندوز/لینوکس)
  const logoPath = req.file.path.replace(/\\/g, "/");

  // ذخیره مسیر لوگو در دیتابیس
  let settings = await SiteSettings.findOne();
  if (!settings) {
    settings = await SiteSettings.create({ logo: logoPath });
  } else {
    settings.logo = logoPath;
    await settings.save();
  }

  res.json({
    message: "Logo uploaded successfully",
    logoPath: logoPath,
  });
});

export { getSettings, updateSettings, uploadLogo };
