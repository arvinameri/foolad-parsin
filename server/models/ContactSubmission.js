// مسیر فایل: server/models/ContactSubmission.js
const mongoose = require("mongoose");

const contactSubmissionSchema = new mongoose.Schema(
  {
    // ==========================================
    // اطلاعات تماس‌گیرنده
    // ==========================================
    name: {
      type: String,
      required: [true, "نام الزامی است"],
      trim: true,
      minlength: [3, "نام باید حداقل ۳ کاراکتر باشد"],
      maxlength: [100, "نام نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد"],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "لطفاً یک ایمیل معتبر وارد کنید"],
    },
    phone: {
      type: String,
      trim: true,
      required: [true, "شماره تلفن الزامی است"],
    },
    company: {
      type: String,
      trim: true,
      maxlength: [150, "نام شرکت نمی‌تواند بیشتر از ۱۵۰ کاراکتر باشد"],
    },
    country: {
      type: String,
      trim: true,
    },

    // ==========================================
    // محتوای پیام
    // ==========================================
    subject: {
      type: String,
      enum: {
        values: [
          "general",
          "products",
          "quote",
          "pricing",
          "shipping",
          "partnership",
          "complaint",
          "technical",
          "other",
        ],
        message: "موضوع «{VALUE}» معتبر نیست",
      },
      default: "general",
    },
    message: {
      type: String,
      required: [true, "متن پیام الزامی است"],
      minlength: [10, "متن پیام باید حداقل ۱۰ کاراکتر باشد"],
      maxlength: [2000, "متن پیام نمی‌تواند بیشتر از ۲۰۰۰ کاراکتر باشد"],
    },

    // ==========================================
    // مدیریت وضعیت
    // ==========================================
    status: {
      type: String,
      enum: {
        values: ["new", "read", "replied", "archived"],
        message: "وضعیت «{VALUE}» معتبر نیست",
      },
      default: "new",
      index: true,
    },

    // ==========================================
    // یادداشت‌های داخلی ادمین
    // ==========================================
    admin_notes: {
      type: String,
      trim: true,
      maxlength: [5000, "یادداشت ادمین نمی‌تواند بیشتر از ۵۰۰۰ کاراکتر باشد"],
    },

    // ==========================================
    // تاریخچه پاسخ‌ها (ذخیره تمام پاسخ‌های ایمیلی)
    // ==========================================
    replies: [
      {
        message: { type: String, required: true },
        subject: { type: String },
        sentAt: { type: Date, default: Date.now },
        sentBy: { type: String, default: "admin" },
      },
    ],
  },
  {
    timestamps: { createdAt: "created_date", updatedAt: "updated_date" },
  },
);

// ==========================================
// ایندکس‌ها برای بهینه‌سازی کوئری‌ها
// ==========================================
contactSubmissionSchema.index({ status: 1, created_date: -1 });
contactSubmissionSchema.index({ email: 1 });
contactSubmissionSchema.index({
  name: "text",
  email: "text",
  company: "text",
  message: "text",
});

// ==========================================
// Virtual: آیا ایمیل دارد؟
// ==========================================
contactSubmissionSchema.virtual("hasEmail").get(function () {
  return Boolean(this.email);
});

// ==========================================
// Virtual: تعداد پاسخ‌ها
// ==========================================
contactSubmissionSchema.virtual("replyCount").get(function () {
  return this.replies ? this.replies.length : 0;
});

// اطمینان از اینکه virtuals در JSON هم ظاهر شوند
contactSubmissionSchema.set("toJSON", { virtuals: true });
contactSubmissionSchema.set("toObject", { virtuals: true });

const ContactSubmission = mongoose.model(
  "ContactSubmission",
  contactSubmissionSchema,
);

module.exports = ContactSubmission;
