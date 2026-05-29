// server/models/QuoteRequest.js
const mongoose = require("mongoose");

/* ─── هر آیتم = یک محصول انتخاب‌شده ─── */
const quoteItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
  },
  productSnapshot: {
    name: { type: String, default: "" },
    factory: { type: String, default: "" },
    size: { type: String, default: "" },
    thickness: { type: String, default: "" },
    width: { type: String, default: "" },
    length: { type: String, default: "" },
    grade: { type: String, default: "" },
    standard: { type: String, default: "" },
    alloy: { type: String, default: "" },
    state: { type: String, default: "" },
    color: { type: String, default: "" },
    mode: { type: String, default: "" },
    weight: { type: Number, default: 0 },
    unit: { type: String, default: "کیلوگرم" },
    price: { type: Number, default: 0 },
    priceStr: { type: String, default: "" },
    categoryTitle: { type: String, default: "" },
    categorySlug: { type: String, default: "" },
    level2: { type: String, default: "" },
  },
  quantity: {
    type: Number,
    default: 1,
    min: 1,
  },
  userNote: {
    type: String,
    maxlength: 500,
    default: "",
  },
});

/* ─── اسکیمای اصلی درخواست قیمت ─── */
const quoteRequestSchema = new mongoose.Schema(
  {
    quoteNumber: {
      type: String,
      unique: true,
    },
    fullName: {
      type: String,
      required: [true, "نام و نام خانوادگی الزامی است"],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "شماره تلفن الزامی است"],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      default: "",
    },
    company: {
      type: String,
      trim: true,
      default: "",
    },
    city: {
      type: String,
      trim: true,
      default: "",
    },
    items: {
      type: [quoteItemSchema],
      validate: {
        validator: (arr) => arr.length > 0,
        message: "حداقل یک محصول باید انتخاب شود",
      },
    },
    generalNote: {
      type: String,
      maxlength: 1000,
      default: "",
    },
    status: {
      type: String,
      enum: [
        "pending",
        "reviewing",
        "quoted",
        "accepted",
        "rejected",
        "expired",
      ],
      default: "pending",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    adminNote: {
      type: String,
      default: "",
    },
    quotedAmount: {
      type: Number,
      default: 0,
    },
    quotedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

/* ─── تولید شماره پیگیری اتوماتیک ─── */
quoteRequestSchema.pre("save", async function (next) {
  if (!this.quoteNumber) {
    const now = new Date();
    const gYear = now.getFullYear();
    const jYear = gYear - 621;
    const rand = Math.floor(1000 + Math.random() * 9000);

    let candidate = `FP-${jYear}-${rand}`;
    const exists = await mongoose
      .model("QuoteRequest")
      .findOne({ quoteNumber: candidate });
    if (exists) {
      candidate = `FP-${jYear}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    this.quoteNumber = candidate;
  }
  next();
});

// ── ایندکس‌ها ──
quoteRequestSchema.index({ status: 1, createdAt: -1 });
quoteRequestSchema.index({ phone: 1 });
quoteRequestSchema.index({ quoteNumber: 1 });

module.exports = mongoose.model("QuoteRequest", quoteRequestSchema);
