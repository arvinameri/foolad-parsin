// مسیر فایل: server/models/CMSPage.js
import mongoose from "mongoose";

const cmsPageSchema = new mongoose.Schema(
  {
    // --- اطلاعات عمومی صفحه ---
    title: {
      type: String,
      required: [true, "Page title is required"],
      trim: true,
    },
    title_fa: {
      type: String,
      trim: true,
    },
    title_ar: {
      type: String,
      trim: true,
    },

    // --- آدرس‌دهی (URL) ---
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      index: true,
      trim: true,
    },

    // --- محتوای صفحه (HTML/Text) ---
    content: {
      type: String,
      // برای صفحات خاص شاید محتوا خالی باشد (فقط طراحی)، پس اجباری نمی‌کنیم
      default: "",
    },
    content_fa: String,
    content_ar: String,

    // --- تنظیمات نوع صفحه ---
    page_type: {
      type: String,
      enum: ["standard", "landing", "legal", "custom"],
      default: "standard",
      // standard: صفحات معمولی متنی
      // landing: صفحات با طراحی خاص (مثل خانه)
      // legal: قوانین و حریم خصوصی
    },

    // --- رسانه ---
    featured_image: {
      type: String,
      default: null,
    },

    // --- تنظیمات SEO (بسیار مهم) ---
    meta_title: {
      type: String,
      trim: true,
      maxlength: [60, "Meta title should be under 60 characters"],
    },
    meta_description: {
      type: String,
      trim: true,
      maxlength: [160, "Meta description should be under 160 characters"],
    },
    meta_keywords: {
      type: String,
      trim: true,
    },

    // --- وضعیت انتشار ---
    status: {
      type: String,
      enum: ["published", "draft", "archived"],
      default: "draft",
      index: true,
    },
  },
  {
    timestamps: { createdAt: "created_date", updatedAt: "updated_date" },
  },
);

// ======================================================
// هوک: تولید خودکار Slug (آدرس صفحه)
// ======================================================
cmsPageSchema.pre("save", function (next) {
  // اگر اسلاگ دستی وارد شده یا تایتل تغییر نکرده، کاری نداریم
  if (!this.isModified("title") && !this.isNew && this.slug) return next();

  if (!this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-") // جایگزینی کاراکترهای غیرمجاز با خط تیره
      .replace(/(^-|-$)+/g, ""); // حذف خط تیره از اول و آخر
  }

  next();
});

const CMSPage = mongoose.model("CMSPage", cmsPageSchema);

export default CMSPage;
