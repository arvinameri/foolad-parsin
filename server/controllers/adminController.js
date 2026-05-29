// مسیر فایل: server/controllers/adminController.js
import asyncHandler from "express-async-handler";
import SiteSettings from "../models/SiteSettings.js";

// @desc    Get Public Site Settings (For Footer/Header)
// @route   GET /api/admin/settings/public
// @access  Public
const getPublicSettings = asyncHandler(async (req, res) => {
  // فقط تنظیماتی که isPublic: true هستند را برمی‌گرداند
  const settings = await SiteSettings.find({ isPublic: true });

  // تبدیل آرایه به آبجکت برای استفاده راحت در فرانت
  const settingsMap = settings.reduce((acc, item) => {
    acc[item.key] = item.value;
    return acc;
  }, {});

  res.json(settingsMap);
});

// @desc    Get All Settings (For Admin Panel)
// @route   GET /api/admin/settings
// @access  Private/Admin
const getAllSettings = asyncHandler(async (req, res) => {
  const settings = await SiteSettings.find({}).sort("group");
  res.json(settings);
});

// @desc    Update or Create Settings
// @route   PUT /api/admin/settings
// @access  Private/Admin
const updateSettings = asyncHandler(async (req, res) => {
  const { settings } = req.body; // انتظار داریم آرایه‌ای از تنظیمات بیاید

  if (!settings || !Array.isArray(settings)) {
    res.status(400);
    throw new Error("Invalid settings data");
  }

  const updatedSettings = [];

  for (const item of settings) {
    // اگر تنظیمات وجود داشت آپدیت کن، اگر نه بساز (upsert)
    const setting = await SiteSettings.findOneAndUpdate(
      { key: item.key },
      {
        value: item.value,
        group: item.group || "general",
        isPublic: item.isPublic !== undefined ? item.isPublic : true,
        description: item.description,
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
    updatedSettings.push(setting);
  }

  res.json(updatedSettings);
});

export { getPublicSettings, getAllSettings, updateSettings };
