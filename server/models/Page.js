// مسیر فایل: server/models/Page.js
import mongoose from "mongoose";

const pageSchema = new mongoose.Schema(
  {
    // --- اطلاعات اصلی ---
    title: {
      type: String,
      required: [true, "عنوان صفحه (انگلیسی) الزامی است"],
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
    slug: {
      type: String,
      required: [true, "Slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    // --- محتوا ---
    content: {
      type: String,
      trim: true,
    },
    content_fa: {
      type: String,
      trim: true,
    },
    content_ar: {
      type: String,
      trim: true,
    },

    // --- تنظیمات صفحه ---
    page_type: {
      type: String,
      enum: ["standard", "landing", "legal"],
      default: "standard",
    },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },

    // --- سئو (SEO) ---
    meta_title: {
      type: String,
      trim: true,
      maxlength: [60, "Meta title shouldn't exceed 60 characters"],
    },
    meta_description: {
      type: String,
      trim: true,
      maxlength: [160, "Meta description shouldn't exceed 160 characters"],
    },
    meta_keywords: {
      type: String, // کلمات کلیدی جدا شده با ویرگول
      trim: true,
    },
  },
  {
    timestamps: { createdAt: "created_date", updatedAt: "updated_date" },
  },
);

// هوک: اطمینان از فرمت صحیح اسلاگ قبل از ذخیره
pageSchema.pre("save", function (next) {
  if (this.isModified("slug")) {
    this.slug = this.slug
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-") // جایگزینی کاراکترهای غیرمجاز با خط تیره
      .replace(/(^-|-$)+/g, ""); // حذف خط تیره از ابتدا و انتهای رشته
  }
  next();
});

const Page = mongoose.model("Page", pageSchema);

export default Page;
