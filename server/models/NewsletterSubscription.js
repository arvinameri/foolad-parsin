// مسیر فایل: server/models/NewsletterSubscription.js
import mongoose from "mongoose";

const newsletterSubscriptionSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email address is required"],
      unique: true, // بسیار مهم: جلوگیری از ثبت تکراری یک ایمیل
      trim: true,
      lowercase: true, // تبدیل به حروف کوچک برای جلوگیری از تکرار (User@test.com == user@test.com)
      match: [
        /^\\w+([\\.-]?\\w+)*@\\w+([\\.-]?\\w+)*(\\.\\w{2,3})+$/,
        "Please provide a valid email address",
      ],
    },
    status: {
      type: String,
      enum: ["active", "unsubscribed"],
      default: "active",
    },
    source: {
      type: String,
      trim: true,
      default: "footer",
      // مشخص می‌کند کاربر از کجا عضو شده: 'footer', 'checkout', 'popup'
      // این برای تحلیل مارکتینگ بسیار مفید است
    },
    // --- فیلدهای مدیریتی ---
    unsubscribe_date: {
      type: Date,
    },
    unsubscribe_reason: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: { createdAt: "created_date", updatedAt: "updated_date" },
  },
);

// ======================================================
// متد هوشمند: لغو اشتراک کاربر
// ======================================================
newsletterSubscriptionSchema.methods.unsubscribe = function (reason) {
  this.status = "unsubscribed";
  this.unsubscribe_date = Date.now();
  if (reason) {
    this.unsubscribe_reason = reason;
  }
  return this.save();
};

const NewsletterSubscription = mongoose.model(
  "NewsletterSubscription",
  newsletterSubscriptionSchema,
);

export default NewsletterSubscription;
