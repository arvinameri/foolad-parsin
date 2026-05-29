// مسیر فایل: server/models/SiteSettings.js
import mongoose from "mongoose";

const siteSettingsSchema = new mongoose.Schema(
  {
    // --- اطلاعات عمومی ---
    companyName: {
      type: String,
      default: "Foolad Tejarat Parsin",
      trim: true,
    },
    tagline: {
      type: String,
      default: "Premium Steel Exports",
      trim: true,
    },
    logo: {
      type: String, // مسیر فایل آپلود شده
      default: "",
    },

    // --- اطلاعات تماس ---
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    salesEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    supportEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },

    // --- تنظیمات زبان ---
    enableFarsi: {
      type: Boolean,
      default: true,
    },
    enableArabic: {
      type: Boolean,
      default: true,
    },

    // --- سئو و آنالیتیکس ---
    gaTrackingId: {
      type: String,
      trim: true,
    },
    metaTitle: {
      type: String,
      trim: true,
    },
    metaDescription: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true, // تاریخ آخرین تغییرات را نگه می‌دارد
  },
);

// جلوگیری از ساخت چندین تنظیمات (Singleton Pattern)
// ما فقط به یک داکیومنت تنظیمات در کل دیتابیس نیاز داریم
const SiteSettings = mongoose.model("SiteSettings", siteSettingsSchema);

export default SiteSettings;
