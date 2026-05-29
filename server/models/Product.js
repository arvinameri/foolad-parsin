// server/models/Product.js
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true },
    categorySlug: { type: String, required: true, index: true },
    categoryTitle: { type: String, default: "" },
    category: {
      level1: { type: String, default: "" },
      level2: { type: String, default: "" },
      level3: { type: String, default: "" },
      level4: { type: String, default: "" },
    },
    factory: { type: String, default: "" },
    size: { type: String, default: "" },
    thickness: { type: String, default: "" },
    width: { type: String, default: "" },
    length: { type: String, default: "" },
    weight: { type: String, default: "" },
    standard: { type: String, default: "" },
    grade: { type: String, default: "" },
    alloy: { type: String, default: "" },
    state: { type: String, default: "" },
    color: { type: String, default: "" },
    mode: { type: String, default: "" },
    place: { type: String, default: "" },
    unit: { type: String, default: "کیلوگرم" },

    price: { type: Number, default: 0 },
    priceStr: { type: String, default: "0" },
    priceUnit: { type: String, default: "تومان" },
    priceUpdatedAt: { type: Date },

    // قیمت دستی ادمین — بدون default تا وقتی ست نشده، وجود نداشته باشه
    priceOverride: { type: Number },

    extra_info: { type: mongoose.Schema.Types.Mixed, default: {} },
    source: {
      fileName: { type: String, default: "" },
      tableName: { type: String, default: "" },
      tableIndex: { type: Number, default: 0 },
      rowIndex: { type: Number, default: 0 },
      scrapedAt: { type: Date },
      url: { type: String, default: "" },
    },

    isActive: { type: Boolean, default: true },
    inStock: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  },
);

// ایندکس‌ها
productSchema.index({ categorySlug: 1, isActive: 1 });
productSchema.index({ slug: 1 });
productSchema.index(
  {
    name: "text",
    factory: "text",
    categoryTitle: "text",
    "category.level1": "text",
    "category.level2": "text",
    "category.level3": "text",
    size: "text",
    grade: "text",
    standard: "text",
    alloy: "text",
    state: "text",
    color: "text",
  },
  {
    weights: {
      name: 10,
      factory: 8,
      categoryTitle: 6,
      "category.level2": 5,
      size: 7,
      grade: 4,
      standard: 3,
      alloy: 3,
      state: 2,
      color: 2,
    },
    name: "product_search_index",
    default_language: "none", // مهم: برای فارسی/عربی
  },
);

module.exports = mongoose.model("Product", productSchema);
