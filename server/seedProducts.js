const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const fs = require("fs");
const mongoose = require("mongoose");

// ─────────────────────────────────────────────
// تنظیمات اولیه
// ─────────────────────────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("❌ MONGO_URI در فایل .env یافت نشد!");
  process.exit(1);
}

const JSON_DIR = path.join(__dirname, "scraped-json");
if (!fs.existsSync(JSON_DIR)) {
  console.error("❌ پوشه scraped-json یافت نشد!");
  process.exit(1);
}

const BATCH_SIZE = 500;

// ─────────────────────────────────────────────
// Schema کامل Product (همگام با server/models/Product.js)
// ─────────────────────────────────────────────────────────────────────────────
const productSchema = new mongoose.Schema(
  {
    // === فیلدهای اصلی ===
    name: { type: String, required: true, trim: true, index: true },
    slug: { type: String, sparse: true, index: true },

    // === کلید اصلی فیلتر ===
    categorySlug: { type: String, default: "", index: true },
    categoryTitle: { type: String, default: "" },

    // === دسته‌بندی سلسله‌مراتبی ===
    category: {
      level1: { type: String, default: "محصولات فولادی" },
      level2: { type: String, default: "" },
      level3: { type: String, default: "" },
      level4: { type: String, default: "" },
    },

    // === مشخصات فنی ===
    factory: { type: String, default: "", index: true },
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
    unit: { type: String, default: "" },

    // === قیمت ===
    price: { type: Number, default: 0, index: true },
    priceStr: { type: String, default: "" },
    priceUnit: { type: String, default: "تومان" },
    priceUpdatedAt: { type: Date, default: Date.now },

    // === اطلاعات داینامیک (ستون‌های متغیر هر جدول) ===
    extra_info: { type: mongoose.Schema.Types.Mixed, default: {} },

    // === منبع داده ===
    source: {
      fileName: { type: String, default: "" },
      tableName: { type: String, default: "" },
      tableIndex: { type: Number, default: 0 },
      rowIndex: { type: Number, default: 0 },
      scrapedAt: { type: String, default: "" },
      url: { type: String, default: "" },
    },

    // === وضعیت ===
    isActive: { type: Boolean, default: true },
    inStock: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    strict: false, // اجازه ذخیره فیلدهای اضافی
  },
);

// ایندکس‌های ترکیبی
productSchema.index({ categorySlug: 1, factory: 1 });
productSchema.index({ categorySlug: 1, price: 1 });
productSchema.index({ name: "text", factory: "text", categorySlug: "text" });

const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);

// ─────────────────────────────────────────────
// مپینگ کامل فایل‌ها به categorySlug و categoryTitle
// ─────────────────────────────────────────────
const FILE_CATEGORY_MAP = {
  // ═══════════════════════════════════════════════════════════════════════════
  // میلگرد
  // ═══════════════════════════════════════════════════════════════════════════
  // ─── میلگردهای سایز ۲۴ تا ۴۰ که مپینگ نداشتن ───
  size_rebar_24: { slug: "rebar-24", title: "میلگرد ۲۴", level2: "میلگرد" },
  size_rebar_26: { slug: "rebar-26", title: "میلگرد ۲۶", level2: "میلگرد" },
  size_rebar_30: { slug: "rebar-30", title: "میلگرد ۳۰", level2: "میلگرد" },
  size_rebar_34: { slug: "rebar-34", title: "میلگرد ۳۴", level2: "میلگرد" },
  size_rebar_36: { slug: "rebar-36", title: "میلگرد ۳۶", level2: "میلگرد" },
  size_rebar_38: { slug: "rebar-38", title: "میلگرد ۳۸", level2: "میلگرد" },
  size_rebar_40: { slug: "rebar-40", title: "میلگرد ۴۰", level2: "میلگرد" },

  "ribbed-rebar": {
    slug: "ribbed-rebar",
    title: "میلگرد آجدار",
    level2: "میلگرد",
  },
  "plain-rebar": {
    slug: "plain-rebar",
    title: "میلگرد ساده",
    level2: "میلگرد",
  },
  "coiled-rebar": {
    slug: "coiled-rebar",
    title: "میلگرد کلاف",
    level2: "میلگرد",
  },
  "alloy-rebar": {
    slug: "alloy-rebar",
    title: "میلگرد آلیاژی",
    level2: "میلگرد",
  },
  "ladder-rebar": {
    slug: "ladder-rebar",
    title: "میلگرد نردبانی",
    level2: "میلگرد",
  },
  "stirrup-rebar": { slug: "stirrup-rebar", title: "خاموت", level2: "میلگرد" },
  "trans-rebar": {
    slug: "trans-rebar",
    title: "میلگرد ترانس",
    level2: "میلگرد",
  },

  // سایزهای میلگرد
  size_rebar_8: { slug: "rebar-8", title: "میلگرد سایز ۸", level2: "میلگرد" },
  size_rebar_10: {
    slug: "rebar-10",
    title: "میلگرد سایز ۱۰",
    level2: "میلگرد",
  },
  size_rebar_12: {
    slug: "rebar-12",
    title: "میلگرد سایز ۱۲",
    level2: "میلگرد",
  },
  size_rebar_14: {
    slug: "rebar-14",
    title: "میلگرد سایز ۱۴",
    level2: "میلگرد",
  },
  size_rebar_16: {
    slug: "rebar-16",
    title: "میلگرد سایز ۱۶",
    level2: "میلگرد",
  },
  size_rebar_18: {
    slug: "rebar-18",
    title: "میلگرد سایز ۱۸",
    level2: "میلگرد",
  },
  size_rebar_20: {
    slug: "rebar-20",
    title: "میلگرد سایز ۲۰",
    level2: "میلگرد",
  },
  size_rebar_22: {
    slug: "rebar-22",
    title: "میلگرد سایز ۲۲",
    level2: "میلگرد",
  },
  size_rebar_25: {
    slug: "rebar-25",
    title: "میلگرد سایز ۲۵",
    level2: "میلگرد",
  },
  size_rebar_28: {
    slug: "rebar-28",
    title: "میلگرد سایز ۲۸",
    level2: "میلگرد",
  },
  size_rebar_32: {
    slug: "rebar-32",
    title: "میلگرد سایز ۳۲",
    level2: "میلگرد",
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // تیرآهن
  // ═══════════════════════════════════════════════════════════════════════════
  "ipe-beam": { slug: "ipe-beam", title: "تیرآهن IPE", level2: "تیرآهن" },
  "h-beam": { slug: "h-beam", title: "تیرآهن هاش (H)", level2: "تیرآهن" },
  honeycomb: {
    slug: "honeycomb-beam",
    title: "تیرآهن لانه زنبوری",
    level2: "تیرآهن",
  },

  // سایزهای تیرآهن
  size_beam_8: { slug: "beam-8", title: "تیرآهن سایز ۸", level2: "تیرآهن" },
  size_beam_10: { slug: "beam-10", title: "تیرآهن سایز ۱۰", level2: "تیرآهن" },
  size_beam_12: { slug: "beam-12", title: "تیرآهن سایز ۱۲", level2: "تیرآهن" },
  size_beam_14: { slug: "beam-14", title: "تیرآهن سایز ۱۴", level2: "تیرآهن" },
  size_beam_16: { slug: "beam-16", title: "تیرآهن سایز ۱۶", level2: "تیرآهن" },
  size_beam_18: { slug: "beam-18", title: "تیرآهن سایز ۱۸", level2: "تیرآهن" },
  size_beam_20: { slug: "beam-20", title: "تیرآهن سایز ۲۰", level2: "تیرآهن" },
  size_beam_22: { slug: "beam-22", title: "تیرآهن سایز ۲۲", level2: "تیرآهن" },
  size_beam_24: { slug: "beam-24", title: "تیرآهن سایز ۲۴", level2: "تیرآهن" },
  size_beam_27: { slug: "beam-27", title: "تیرآهن سایز ۲۷", level2: "تیرآهن" },
  size_beam_30: { slug: "beam-30", title: "تیرآهن سایز ۳۰", level2: "تیرآهن" },

  // ═══════════════════════════════════════════════════════════════════════════
  // لوله
  // ═══════════════════════════════════════════════════════════════════════════
  "galvanized-pipe": {
    slug: "galvanized-pipe",
    title: "لوله گالوانیزه",
    level2: "لوله",
  },
  "industrial-pipe": {
    slug: "industrial-pipe",
    title: "لوله صنعتی",
    level2: "لوله",
  },
  manisman: { slug: "seamless-pipe", title: "لوله مانیسمان", level2: "لوله" },
  seamless: { slug: "seamless-pipe", title: "لوله مانیسمان", level2: "لوله" },
  scaffolding: {
    slug: "scaffolding-pipe",
    title: "لوله داربستی",
    level2: "لوله",
  },
  "furniture-pipe": {
    slug: "furniture-pipe",
    title: "لوله مبلی",
    level2: "لوله",
  },
  "gas-pipe": { slug: "gas-pipe", title: "لوله گازی", level2: "لوله" },
  "casing-pipe": { slug: "casing-pipe", title: "لوله جداری", level2: "لوله" },
  "spiral-pipe": { slug: "spiral-pipe", title: "لوله اسپیرال", level2: "لوله" },
  "black-pipe": { slug: "black-pipe", title: "لوله سیاه", level2: "لوله" },
  "test-pipe": { slug: "test-pipe", title: "لوله تست", level2: "لوله" },
  "api-pipe": { slug: "api-pipe", title: "لوله API", level2: "لوله" },

  // ═══════════════════════════════════════════════════════════════════════════
  // ورق
  // ═══════════════════════════════════════════
  "black-sheet": { slug: "black-sheet", title: "ورق سیاه", level2: "ورق" },
  "galvanized-sheet": {
    slug: "galvanized-sheet",
    title: "ورق گالوانیزه",
    level2: "ورق",
  },
  "color-coated": { slug: "colored-sheet", title: "ورق رنگی", level2: "ورق" },
  "colored-sheet": { slug: "colored-sheet", title: "ورق رنگی", level2: "ورق" },
  "oil-sheet": { slug: "oiled-sheet", title: "ورق روغنی", level2: "ورق" },
  "oiled-sheet": { slug: "oiled-sheet", title: "ورق روغنی", level2: "ورق" },
  "acid-wash": {
    slug: "acid-washed-sheet",
    title: "ورق اسیدشویی",
    level2: "ورق",
  },
  "st-52": { slug: "st52-sheet", title: "ورق ST52", level2: "ورق" },
  st52: { slug: "st52-sheet", title: "ورق ST52", level2: "ورق" },
  "stainless-steel-sheet": {
    slug: "stainless-sheet",
    title: "ورق استیل",
    level2: "ورق",
  },
  stainless: { slug: "stainless-sheet", title: "ورق استیل", level2: "ورق" },
  "aluminum-sheet": {
    slug: "aluminum-sheet",
    title: "ورق آلومینیوم",
    level2: "ورق",
  },
  "corrugated-sheet": {
    slug: "corrugated-sheet",
    title: "ورق شیاردار",
    level2: "ورق",
  },
  "deck-sheet": { slug: "deck-sheet", title: "ورق عرشه فولادی", level2: "ورق" },
  "steel-belts": { slug: "steel-belt", title: "تسمه فولادی", level2: "ورق" },
  checkered: { slug: "checkered-sheet", title: "ورق آجدار", level2: "ورق" },
  "hot-rolled": { slug: "hot-rolled-sheet", title: "ورق گرم", level2: "ورق" },
  "cold-rolled": { slug: "cold-rolled-sheet", title: "ورق سرد", level2: "ورق" },

  // ═══════════════════════════════════════════════════════════════════════════
  // پروفیل
  // ═══════════════════════════════════════════════════════════════════════════
  "c-purlin": { slug: "c-profile", title: "پروفیل C", level2: "پروفیل" },
  "z-purlin": { slug: "z-profile", title: "پروفیل Z", level2: "پروفیل" },
  "column-box": {
    slug: "column-profile",
    title: "قوطی ستونی",
    level2: "پروفیل",
  },
  "door-window": {
    slug: "door-window-profile",
    title: "پروفیل درب و پنجره",
    level2: "پروفیل",
  },
  "door-widow": {
    slug: "door-window-profile",
    title: "پروفیل درب و پنجره",
    level2: "پروفیل",
  },
  flashing: {
    slug: "flashing-profile",
    title: "پروفیل فلاشینگ",
    level2: "پروفیل",
  },
  "furniture-square-tube": {
    slug: "furniture-profile",
    title: "قوطی مبلی",
    level2: "پروفیل",
  },
  "galvanized-square-tube": {
    slug: "galvanized-profile",
    title: "قوطی گالوانیزه",
    level2: "پروفیل",
  },
  "industrial-square-tube": {
    slug: "industrial-profile",
    title: "قوطی صنعتی",
    level2: "پروفیل",
  },
  "patterned-profile": {
    slug: "patterned-profile",
    title: "پروفیل فرم‌دار",
    level2: "پروفیل",
  },
  studs: { slug: "stud-profile", title: "پروفیل استاد", level2: "پروفیل" },

  // ═══════════════════════════════════════════════════════════════════════════
  // نبشی و ناودانی
  // ═══════════════════════════════════════════
  "steel-angle": {
    slug: "steel-angle",
    title: "نبشی",
    level2: "نبشی و ناودانی",
  },
  angle: { slug: "steel-angle", title: "نبشی", level2: "نبشی و ناودانی" },
  channel: {
    slug: "steel-channel",
    title: "ناودانی",
    level2: "نبشی و ناودانی",
  },
  "steel-channel": {
    slug: "steel-channel",
    title: "ناودانی",
    level2: "نبشی و ناودانی",
  },
  "steel-stud": {
    slug: "steel-stud",
    title: "استاد",
    level2: "نبشی و ناودانی",
  },
  "steel-t-bar": {
    slug: "t-bar",
    title: "سپری (تی‌بار)",
    level2: "نبشی و ناودانی",
  },
  "t-bar": { slug: "t-bar", title: "سپری (تی‌بار)", level2: "نبشی و ناودانی" },

  // ═══════════════════════════════════════════════════════════════════════════
  // مواد اولیه
  // ═══════════════════════════════════════════
  "ferro-alloy": {
    slug: "ferro-alloy",
    title: "فروآلیاژ",
    level2: "مواد اولیه",
  },
  ferroalloy: { slug: "ferro-alloy", title: "فروآلیاژ", level2: "مواد اولیه" },
  "sponge-iron": {
    slug: "sponge-iron",
    title: "آهن اسفنجی",
    level2: "مواد اولیه",
  },
  "alloy-ingot": {
    slug: "alloy-ingot",
    title: "شمش آلیاژی",
    level2: "مواد اولیه",
  },
  "steel-ingot": {
    slug: "steel-ingot",
    title: "شمش فولادی",
    level2: "مواد اولیه",
  },
  billet: { slug: "billet", title: "بیلت", level2: "مواد اولیه" },
  bloom: { slug: "bloom", title: "بلوم", level2: "مواد اولیه" },
  slab: { slug: "slab", title: "اسلب", level2: "مواد اولیه" },
  scrap: { slug: "scrap", title: "قراضه", level2: "مواد اولیه" },

  // ═══════════════════════════════════════════════════════════════════════════
  // توری و سیم
  // ═══════════════════════════════════════════
  "chicken-wire": {
    slug: "chicken-wire",
    title: "توری مرغی",
    level2: "توری و سیم",
  },
  "crimped-wire": {
    slug: "crimped-wire",
    title: "توری پرسی",
    level2: "توری و سیم",
  },
  "gabion-mesh": {
    slug: "gabion-mesh",
    title: "توری گابیون",
    level2: "توری و سیم",
  },
  "hexagonal-wire": {
    slug: "hexagonal-wire",
    title: "توری شش‌ضلعی",
    level2: "توری و سیم",
  },
  "fence-mesh": {
    slug: "fence-mesh",
    title: "توری حصاری",
    level2: "توری و سیم",
  },
  "welded-mesh": {
    slug: "welded-mesh",
    title: "توری جوشی",
    level2: "توری و سیم",
  },
  "steel-wire": {
    slug: "steel-wire",
    title: "سیم فولادی",
    level2: "توری و سیم",
  },
  "steel-wire-price": {
    slug: "steel-wire",
    title: "سیم فولادی",
    level2: "توری و سیم",
  },
  "binding-wire": {
    slug: "binding-wire",
    title: "سیم آرماتوربندی",
    level2: "توری و سیم",
  },
  "barbed-wire": {
    slug: "barbed-wire",
    title: "سیم خاردار",
    level2: "توری و سیم",
  },
  "circular-barbed": {
    slug: "circular-barbed",
    title: "سیم خاردار حلقوی",
    level2: "توری و سیم",
  },
  "circular-razor": {
    slug: "razor-wire",
    title: "سیم تیغی",
    level2: "توری و سیم",
  },
  "linear-barbed": {
    slug: "linear-barbed",
    title: "سیم خاردار خطی",
    level2: "توری و سیم",
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // فنس و حفاظ
  // ═══════════════════════════════════════════
  "one-end-bent": {
    slug: "single-bent-post",
    title: "پایه تک‌خم",
    level2: "فنس و حفاظ",
  },
  "two-end-bent": {
    slug: "double-bent-post",
    title: "پایه دوخم",
    level2: "فنس و حفاظ",
  },
  "simple-steel-fence": {
    slug: "simple-fence",
    title: "فنس ساده",
    level2: "فنس و حفاظ",
  },
  "fence-post": { slug: "fence-post", title: "پایه فنس", level2: "فنس و حفاظ" },

  // ═══════════════════════════════════════════════════════════════════════════
  // خرپا و سازه
  // ═══════════════════════════════════════════
  "steel-truss": { slug: "steel-truss", title: "خرپا", level2: "خرپا و سازه" },
  truss: { slug: "steel-truss", title: "خرپا", level2: "خرپا و سازه" },
  "zig-zag": { slug: "zigzag", title: "زیگزاگ", level2: "خرپا و سازه" },
  zigzag: { slug: "zigzag", title: "زیگزاگ", level2: "خرپا و سازه" },
};

// ─────────────────────────────────────────────
// مپینگ هدرهای فارسی به فیلدهای استاندارد
// ─────────────────────────────────────────────
const HEADER_TO_FIELD = {
  // قیمت
  "قیمت (تومان)": "price",
  "قیمت(تومان)": "price",
  قیمت: "price",
  "قیمت روز": "price",
  "فی (تومان)": "price",
  "قیمت (ریال)": "price",
  "قیمت هر کیلو": "price",
  "قیمت هر شاخه": "price",
  price: "price",

  // نام
  "نام محصول": "name",
  محصول: "name",
  عنوان: "name",
  نام: "name",
  شرح: "name",
  "شرح کالا": "name",
  name: "name",

  // کارخانه
  کارخانه: "factory",
  برند: "factory",
  تولیدکننده: "factory",
  "نام کارخانه": "factory",
  factory: "factory",
  brand: "factory",

  // سایز
  سایز: "size",
  "سایز (mm)": "size",
  "سایز (میلیمتر)": "size",
  "نوع تیرآهن": "size",
  "سایز میلگرد": "size",
  "سایز لوله": "size",
  "قطر (mm)": "size",
  قطر: "size",
  size: "size",

  // ضخامت
  ضخامت: "thickness",
  "ضخامت (mm)": "thickness",
  "ضخامت (میلیمتر)": "thickness",
  thickness: "thickness",

  // عرض
  عرض: "width",
  "عرض (mm)": "width",
  "عرض (متر)": "width",
  width: "width",

  // طول
  طول: "length",
  "طول (m)": "length",
  "طول (متر)": "length",
  "طول شاخه": "length",
  "طول شاخه (m)": "length",
  length: "length",

  // وزن
  وزن: "weight",
  "وزن (kg)": "weight",
  "وزن (کیلوگرم)": "weight",
  "وزن شاخه": "weight",
  "وزن تقریبی": "weight",
  weight: "weight",

  // آلیاژ و گرید
  آلیاژ: "alloy",
  گرید: "grade",
  جنس: "alloy",
  alloy: "alloy",
  grade: "grade",

  // حالت
  حالت: "mode",
  نوع: "mode",
  "نوع محصول": "mode",
  mode: "mode",

  // استاندارد
  استاندارد: "standard",
  standard: "standard",

  // واحد
  واحد: "unit",
  "واحد فروش": "unit",
  unit: "unit",

  // محل
  "محل بارگیری": "place",
  "محل تحویل": "place",
  انبار: "place",
  place: "place",

  // رنگ
  رنگ: "color",
  color: "color",
};

// ─────────────────────────────────────────────────────────────────────────────
// توابع کمکی
// ─────────────────────────────────────────────

/**
 * تبدیل اعداد فارسی/عربی به انگلیسی
 */
function faToEn(str) {
  if (!str) return str;
  return String(str)
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660));
}

/**
 * پردازش و استخراج قیمت از رشته
 */
function parsePrice(value) {
  if (value === null || value === undefined) return 0;
  if (typeof value === "number") return value > 0 ? value : 0;

  const str = faToEn(String(value)).replace(/[^0-9.]/g, "");
  const num = parseFloat(str);

  if (isNaN(num) || num <= 0) return 0;

  // اگر عدد خیلی بزرگ بود (احتمالاً ریال)، تبدیل به تومان
  if (num > 1_000_000_000) return Math.round(num / 10);

  return num;
}

/**
 * پردازش وزن
 */
function parseWeight(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return String(value);

  const str = faToEn(String(value)).trim();
  // حذف واحدها و نگه‌داشتن عدد
  const cleaned = str.replace(/[^\d.]/g, "");
  return cleaned || str; // اگر عددی نبود، خود رشته اصلی برگردد
}

/**
 * تمیزکاری رشته‌ها — حذف فاصله اضافی، trim و تبدیل اعداد
 */
function cleanStr(val) {
  if (val === null || val === undefined) return "";
  return faToEn(String(val)).replace(/\s+/g, " ").trim();
}

/**
 * تولید slug از نام محصول
 */
function generateSlug(name) {
  if (!name) return "";
  return name
    .replace(/[^\u0600-\u06FFa-zA-Z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase()
    .substring(0, 120);
}

/**
 * شناسایی نام فایل و استخراج categorySlug
 */
function getCategoryFromFilename(filename) {
  // حذف پسوند
  const base = filename.replace(/\.json$/i, "").toLowerCase();

  // بررسی مستقیم در مپ
  if (FILE_CATEGORY_MAP[base]) {
    return FILE_CATEGORY_MAP[base];
  }

  // جستجوی جزئی — اگر base شامل یکی از کلیدها باشد
  for (const [key, info] of Object.entries(FILE_CATEGORY_MAP)) {
    if (base.includes(key) || key.includes(base)) {
      return info;
    }
  }

  // اگر هیچ‌چیز پیدا نشد
  return {
    slug: base,
    title: base.replace(/-/g, " "),
    level2: "سایر",
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// پردازش یک ردیف خام به سند Product
// ─────────────────────────────────────────────

function processRow(row, headers, catInfo, sourceInfo, rowIndex) {
  if (!row || typeof row !== "object") return null;

  // 1) ابتدا هدرها را به فیلدهای استاندارد و extra_info تفکیک کنیم
  const standard = {
    name: "",
    factory: "",
    size: "",
    thickness: "",
    width: "",
    length: "",
    weight: "",
    standard: "",
    grade: "",
    alloy: "",
    state: "",
    color: "",
    mode: "",
    place: "",
    unit: "",
    price: 0,
    priceStr: "",
  };
  const extra = {};

  // اگر row یک آرایه باشد (هر سلول بر اساس ایندکس هدر)
  if (Array.isArray(row)) {
    if (!headers || headers.length === 0) return null;
    headers.forEach((header, i) => {
      const val = row[i] !== undefined ? row[i] : "";
      const mappedField =
        HEADER_TO_FIELD[header] || HEADER_TO_FIELD[header.trim()];
      if (mappedField) {
        standard[mappedField] = val;
      } else {
        if (header && String(header).trim()) {
          extra[header.trim()] = cleanStr(val);
        }
      }
    });
  }
  // اگر row یک آبجکت باشد (key-value)
  else {
    for (const [key, val] of Object.entries(row)) {
      if (key === "__rowNum" || key === "_id" || key === "id") continue;
      const headerKey = key.trim();
      const mappedField = HEADER_TO_FIELD[headerKey];
      if (mappedField) {
        standard[mappedField] = val;
      } else {
        if (headerKey) {
          extra[headerKey] = cleanStr(val);
        }
      }
    }
  }

  // 2) پردازش قیمت
  const rawPrice = standard.price;
  const priceNum = parsePrice(rawPrice);
  const priceStr = rawPrice ? cleanStr(rawPrice) : "";

  // 3) تولید نام — اگر نام خالی بود، از ستون‌های دیگر بسازیم
  let name = cleanStr(standard.name);
  if (!name) {
    const parts = [
      catInfo.title || "",
      cleanStr(standard.factory),
      cleanStr(standard.size),
      cleanStr(standard.thickness)
        ? `ضخامت ${cleanStr(standard.thickness)}`
        : "",
    ].filter(Boolean);
    name = parts.join(" - ");
  }
  if (!name || name.length < 2) return null; // ردیف بی‌معنی

  // 4) پردازش وزن
  const weightVal = parseWeight(standard.weight);

  // 5) ساخت سند نهایی
  const doc = {
    name: name,
    slug: generateSlug(name),
    categorySlug: catInfo.slug,
    categoryTitle: catInfo.title,

    category: {
      level1: "محصولات فولادی",
      level2: catInfo.level2 || "",
      level3: catInfo.title || "",
      level4: "",
    },

    factory: cleanStr(standard.factory),
    size: cleanStr(standard.size),
    thickness: cleanStr(standard.thickness),
    width: cleanStr(standard.width),
    length: cleanStr(standard.length),
    weight: weightVal,
    standard: cleanStr(standard.standard),
    grade: cleanStr(standard.grade),
    alloy: cleanStr(standard.alloy),
    state: cleanStr(standard.state),
    color: cleanStr(standard.color),
    mode: cleanStr(standard.mode),
    place: cleanStr(standard.place),
    unit: cleanStr(standard.unit),

    price: priceNum,
    priceStr: priceStr,
    priceUnit: "تومان",
    priceUpdatedAt: new Date(),

    extra_info: Object.keys(extra).length > 0 ? extra : {},

    source: {
      fileName: sourceInfo.fileName || "",
      tableName: sourceInfo.tableName || "",
      tableIndex: sourceInfo.tableIndex || 0,
      rowIndex: rowIndex,
      scrapedAt: sourceInfo.scrapedAt || new Date().toISOString(),
      url: sourceInfo.url || "",
    },

    isActive: true,
    inStock: priceNum > 0,
  };

  return doc;
}

// ─────────────────────────────────────────────────────────────────────────────
// پردازش یک فایل JSON
// پشتیبانی از ساختارهای مختلف:
//   1. آرایه‌ای از ردیف‌ها (Array of Objects)
//   2. آرایه‌ای از جداول (Array of Tables) — هر جدول شامل headers + rows
//   3. آبجکتی حاوی جداول (Object with table keys)
//   4. آبجکتی با فیلد data یا products
// ─────────────────────────────────────────────

function processFile(filePath, filename) {
  let raw;
  try {
    const content = fs.readFileSync(filePath, "utf8");
    raw = JSON.parse(content);
  } catch (err) {
    console.warn(`  ⚠️  خطا در خواندن ${filename}: ${err.message}`);
    return [];
  }

  const catInfo = getCategoryFromFilename(filename);
  const baseSource = {
    fileName: filename,
    tableName: "",
    tableIndex: 0,
    scrapedAt: new Date().toISOString(),
    url: "",
  };

  const docs = [];

  // ─── ساختار ۱: آرایه مستقیم ─────────────────────────────────────────
  if (Array.isArray(raw)) {
    // بررسی اینکه آرایه‌ای از جداول است یا ردیف‌های ساده
    if (raw.length > 0 && raw[0] !== null && typeof raw[0] === "object") {
      // اگر عنصر اول خودش headers و rows دارد → آرایه جداول
      if (raw[0].headers && Array.isArray(raw[0].rows)) {
        raw.forEach((table, tIdx) => {
          const headers = table.headers || [];
          const rows = table.rows || [];
          const tableName = table.title || table.name || `جدول ${tIdx + 1}`;
          const src = { ...baseSource, tableName, tableIndex: tIdx };

          rows.forEach((row, rIdx) => {
            const doc = processRow(row, headers, catInfo, src, rIdx);
            if (doc) docs.push(doc);
          });
        });
      }
      // اگر عنصر اول خودش data دارد
      else if (raw[0].data && Array.isArray(raw[0].data)) {
        raw.forEach((table, tIdx) => {
          const tableData = table.data || [];
          const tableName = table.title || table.name || `جدول ${tIdx + 1}`;
          const src = { ...baseSource, tableName, tableIndex: tIdx };

          // بررسی: اولین عنصر data هدر است؟
          if (tableData.length > 1 && Array.isArray(tableData[0])) {
            const headers = tableData[0].map((h) => String(h).trim());
            for (let rIdx = 1; rIdx < tableData.length; rIdx++) {
              const doc = processRow(
                tableData[rIdx],
                headers,
                catInfo,
                src,
                rIdx - 1,
              );
              if (doc) docs.push(doc);
            }
          } else {
            tableData.forEach((row, rIdx) => {
              const doc = processRow(row, null, catInfo, src, rIdx);
              if (doc) docs.push(doc);
            });
          }
        });
      }
      // آرایه ساده از آبجکت‌ها (هر آبجکت = یک ردیف)
      else {
        raw.forEach((row, rIdx) => {
          const doc = processRow(row, null, catInfo, baseSource, rIdx);
          if (doc) docs.push(doc);
        });
      }
    }
  }
  // ─── ساختار ۲: آبجکت حاوی جداول ─────────────────────────────────────
  else if (typeof raw === "object" && raw !== null) {
    // بررسی فیلدهای معروف
    const dataField =
      raw.data ||
      raw.products ||
      raw.items ||
      raw.rows ||
      raw.tables ||
      raw.result;

    if (Array.isArray(dataField)) {
      // اگر فیلد data خودش آرایه از جداول باشد
      if (
        dataField.length > 0 &&
        dataField[0] !== null &&
        typeof dataField[0] === "object" &&
        (dataField[0].headers || dataField[0].rows || dataField[0].data)
      ) {
        dataField.forEach((table, tIdx) => {
          const headers = table.headers || [];
          const rows = table.rows || table.data || [];
          const tableName = table.title || table.name || `جدول ${tIdx + 1}`;
          const src = { ...baseSource, tableName, tableIndex: tIdx };

          if (Array.isArray(rows) && rows.length > 0) {
            // اگر rows[0] آرایه باشد و headers داریم
            if (Array.isArray(rows[0]) && headers.length > 0) {
              rows.forEach((row, rIdx) => {
                const doc = processRow(row, headers, catInfo, src, rIdx);
                if (doc) docs.push(doc);
              });
            }
            // اگر rows آبجکت باشد
            else {
              rows.forEach((row, rIdx) => {
                const doc = processRow(
                  row,
                  headers.length > 0 ? headers : null,
                  catInfo,
                  src,
                  rIdx,
                );
                if (doc) docs.push(doc);
              });
            }
          }
        });
      }
      // فیلد data آرایه ساده از ردیف‌ها
      else {
        dataField.forEach((row, rIdx) => {
          const doc = processRow(row, null, catInfo, baseSource, rIdx);
          if (doc) docs.push(doc);
        });
      }
    }
    // آبجکتی با کلیدهای نامشخص — هر کلید یک جدول
    else {
      let tIdx = 0;
      for (const [key, value] of Object.entries(raw)) {
        if (key.startsWith("_") || key === "meta" || key === "timestamp")
          continue;

        if (Array.isArray(value)) {
          const tableName = key;
          const src = { ...baseSource, tableName, tableIndex: tIdx };

          // اگر آرایه از آبجکت‌ها
          if (
            value.length > 0 &&
            typeof value[0] === "object" &&
            !Array.isArray(value[0])
          ) {
            value.forEach((row, rIdx) => {
              const doc = processRow(row, null, catInfo, src, rIdx);
              if (doc) docs.push(doc);
            });
          }
          // اگر آرایه از آرایه‌ها (اولی هدر)
          else if (value.length > 1 && Array.isArray(value[0])) {
            const headers = value[0].map((h) => String(h).trim());
            for (let rIdx = 1; rIdx < value.length; rIdx++) {
              const doc = processRow(
                value[rIdx],
                headers,
                catInfo,
                src,
                rIdx - 1,
              );
              if (doc) docs.push(doc);
            }
          }

          tIdx++;
        }
        // اگر مقدار یک آبجکت حاوی rows باشد
        else if (
          typeof value === "object" &&
          value !== null &&
          (value.rows || value.data)
        ) {
          const innerRows = value.rows || value.data;
          const innerHeaders = value.headers || [];
          const tableName = value.title || value.name || key;
          const src = { ...baseSource, tableName, tableIndex: tIdx };

          if (Array.isArray(innerRows)) {
            innerRows.forEach((row, rIdx) => {
              const doc = processRow(
                row,
                innerHeaders.length > 0 ? innerHeaders : null,
                catInfo,
                src,
                rIdx,
              );
              if (doc) docs.push(doc);
            });
          }
          tIdx++;
        }
      }
    }
  }

  return docs;
}

// ─────────────────────────────────────────────────────────────────────────────
// درج دسته‌ای (Batch Insert)
// ─────────────────────────────────────────────

async function bulkInsertDocs(allDocs) {
  if (allDocs.length === 0) {
    console.log("⚠️  هیچ سندی برای درج وجود ندارد.");
    return 0;
  }

  let inserted = 0;
  const totalBatches = Math.ceil(allDocs.length / BATCH_SIZE);

  for (let i = 0; i < allDocs.length; i += BATCH_SIZE) {
    const batch = allDocs.slice(i, i + BATCH_SIZE);
    const batchNum = Math.floor(i / BATCH_SIZE) + 1;

    try {
      const ops = batch.map((doc) => ({
        insertOne: { document: doc },
      }));

      const result = await Product.bulkWrite(ops, { ordered: false });
      inserted += result.insertedCount;

      // نمایش پیشرفت
      const pct = ((batchNum / totalBatches) * 100).toFixed(1);
      process.stdout.write(
        `\r  📦 بسته ${batchNum}/${totalBatches} (${pct}%) — ${inserted} سند درج شده`,
      );
    } catch (err) {
      // خطاهای duplicate key را نادیده بگیر
      if (
        err.code === 11000 ||
        (err.writeErrors && err.writeErrors.length > 0)
      ) {
        const successCount = err.result ? err.result.nInserted || 0 : 0;
        inserted += successCount;
        console.warn(
          `\n  ⚠️  بسته ${batchNum}: ${err.writeErrors?.length || 0} خطای تکراری — ${successCount} درج موفق`,
        );
      } else {
        console.error(`\n  ❌ خطا در بسته ${batchNum}: ${err.message}`);
      }
    }
  }

  console.log(""); // خط جدید بعد از progress
  return inserted;
}

// ─────────────────────────────────────────────────────────────────────────────
// اجرای اصلی
// ─────────────────────────────────────────────

async function main() {
  console.log("╔═══════════════════════════════════════════════════════════╗");
  console.log("║           🚀 شروع Seed محصولات — نسخه نهایی             ║");
  console.log("╚═══════════════════════════════════════════════════════════╝");
  console.log("");

  // 1) اتصال به دیتابیس
  try {
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ اتصال به MongoDB برقرار شد.");
    console.log(`   📍 ${MONGO_URI.replace(/\/\/.*@/, "//***@")}`);
  } catch (err) {
    console.error("❌ خطا در اتصال به MongoDB:", err.message);
    process.exit(1);
  }

  // 2) حذف تمام داده‌های قبلی
  console.log("\n🗑️  حذف داده‌های قبلی...");
  const deleteResult = await Product.deleteMany({});
  console.log(`   ✅ ${deleteResult.deletedCount} سند حذف شد.`);

  // 3) خواندن تمام فایل‌های JSON
  const jsonFiles = fs
    .readdirSync(JSON_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();
  console.log(`\n📂 ${jsonFiles.length} فایل JSON یافت شد در: ${JSON_DIR}\n`);

  if (jsonFiles.length === 0) {
    console.error("❌ هیچ فایل JSON یافت نشد!");
    await mongoose.disconnect();
    process.exit(1);
  }

  // 4) پردازش فایل‌ها
  const allDocs = [];
  const stats = {
    files: { total: jsonFiles.length, success: 0, empty: 0, error: 0 },
    categories: {},
  };

  for (const filename of jsonFiles) {
    const filePath = path.join(JSON_DIR, filename);

    try {
      const docs = processFile(filePath, filename);

      if (docs.length > 0) {
        allDocs.push(...docs);
        stats.files.success++;

        // آمار دسته‌بندی
        const slug = docs[0].categorySlug;
        if (!stats.categories[slug]) {
          stats.categories[slug] = { title: docs[0].categoryTitle, count: 0 };
        }
        stats.categories[slug].count += docs.length;

        console.log(
          `  ✅ ${filename} → ${docs[0].categorySlug} (${docs.length} محصول)`,
        );
      } else {
        stats.files.empty++;
        console.log(`  ⚪ ${filename} → خالی / بدون ردیف معتبر`);
      }
    } catch (err) {
      stats.files.error++;
      console.error(`  ❌ ${filename} → خطا: ${err.message}`);
    }
  }

  // 5) درج در دیتابیس
  console.log(
    `\n📥 درج ${allDocs.length.toLocaleString("fa-IR")} سند در دیتابیس...\n`,
  );
  const insertedCount = await bulkInsertDocs(allDocs);

  // 6) ایجاد ایندکس‌ها
  console.log("\n🔧 ایجاد ایندکس‌ها...");
  try {
    await Product.syncIndexes();
    console.log("   ✅ ایندکس‌ها با موفقیت ایجاد شدند.");
  } catch (err) {
    console.warn("   ⚠️  خطا در ایجاد ایندکس‌ها:", err.message);
  }

  // 7) گزارش نهایی
  const finalCount = await Product.countDocuments();
  const uniqueSlugs = await Product.distinct("categorySlug");

  console.log(
    "\n╔═══════════════════════════════════════════════════════════╗",
  );
  console.log("║                    📊 گزارش نهایی                        ║");
  console.log("╠═══════════════════════════════════════════════════════════╣");
  console.log(
    `║  📁 فایل‌ها: ${stats.files.total} کل | ${stats.files.success} موفق | ${stats.files.empty} خالی | ${stats.files.error} خطا`,
  );
  console.log(`║  📦 اسناد پردازش‌شده: ${allDocs.length.toLocaleString()}`);
  console.log(`║  ✅ اسناد درج‌شده:    ${insertedCount.toLocaleString()}`);
  console.log(`║  🏷️  دسته‌بندی‌ها:     ${uniqueSlugs.length} عدد`);
  console.log(`║  📈 کل اسناد در DB:   ${finalCount.toLocaleString()}`);
  console.log("╠═══════════════════════════════════════════════════════════╣");
  console.log("║                 دسته‌بندی‌ها به تفکیک:                    ║");
  console.log("╠═══════════════════════════════════════════════════════════╣");

  // مرتب‌سازی بر اساس تعداد
  const sortedCats = Object.entries(stats.categories).sort(
    (a, b) => b[1].count - a[1].count,
  );

  for (const [slug, info] of sortedCats) {
    const count = String(info.count).padStart(6);
    const title = (info.title || slug).padEnd(25);
    console.log(`║  ${title} (${slug}) → ${count} محصول`);
  }

  console.log("╚═══════════════════════════════════════════════════════════╝");

  // 8) اتمام
  await mongoose.disconnect();
  console.log("\n🔌 اتصال دیتابیس قطع شد.");
  console.log("🎉 عملیات See پایان رسید!\n");
  process.exit(0);
}

// ─────────────────────────────────────────────────────────────────────────────
// اجرا
// ─────────────────────────────────────────────
main().catch((err) => {
  console.error("❌ خطای غیرمنتظره:", err);
  mongoose.disconnect().finally(() => process.exit(1));
});
