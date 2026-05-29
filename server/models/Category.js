const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "نام دسته‌بندی الزامی است"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Slug الزامی است"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    // ارجاع به دسته‌بندی پدر (برای ایجاد ساختار درختی منوها)
    parentCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },
    icon: {
      type: String, // مسیر آیکون یا نام کلاس (مثلا برای نمایش در Header)
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // ایجاد خودکار createdAt و updatedAt
  },
);

// ایندکس‌گذاری برای جستجوی سریع‌تر بر اساس اسلاگ
categorySchema.index({ slug: 1 });

module.exports = mongoose.model("Category", categorySchema);
