// =============================================================================
// updatePrices.js v6.0 — Production-Ready Steel Price Updater
// =============================================================================
// ساختار JSON:  { url, scrapedAt, totalTables, totalRows, tables[] }
//   tables[]:    { index, name, headerCount, headers[], rowCount, rows[] }
//   rows[]:      { "ردیف":"1", "سایز":"10", "قیمت (تومان)":"104,545", ... }
//
// ساختار DB:    { name, categorySlug, factory, size, thickness, weight,
//                 length, price, priceStr, priceUnit, priceUpdatedAt, ... }
//
// Usage:
//   node updatePrices.js                  →  DRY-RUN (بدون تغییر)
//   node updatePrices.js --apply          →  اجرای واقعی
//   node updatePrices.js --apply --verbose →  اجرای واقعی + لاگ کامل
// =============================================================================

const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

// ─── CONFIG ──────────────────────────────────────────────────────────────────
const DRY_RUN = !process.argv.includes("--apply");
const VERBOSE = process.argv.includes("--verbose");
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/foolad_db";
const JSON_DIR = path.join(__dirname, "scraped-json");

// ─── PRODUCT SCHEMA (Minimal — matches your existing model) ──────────────────
const productSchema = new mongoose.Schema(
  {
    name: String,
    slug: String,
    categorySlug: { type: String, index: true },
    categoryTitle: String,
    category: {
      level1: String,
      level2: String,
      level3: String,
      level4: String,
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
    priceUpdatedAt: Date,
    priceOverride: Number,
    extra_info: { type: mongoose.Schema.Types.Mixed, default: {} },
    source: {
      fileName: { type: String, default: "" },
      tableName: { type: String, default: "" },
      tableIndex: { type: Number, default: 0 },
    },
    isActive: { type: Boolean, default: true },
    inStock: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);

// =============================================================================
// 1. COMPREHENSIVE FILE → CATEGORY-SLUG MAPPING
// =============================================================================
// ساخت شده بر اساس ۸۶ فایل JSON و ۷۵ categorySlug متمایز در دیتابیس

const FILE_TO_SLUGS = {
  // ── تیرآهن (Beams) ──
  "beam_h-beam-price": ["h-beam"],
  "beam_honeycomb-beam-price": ["honeycomb-beam"],
  "beam_ipe-beam-price": ["ipe-beam"],

  // ── تیرآهن بر اساس سایز ──
  size_beam_12: ["beam-12"],
  size_beam_14: ["beam-14"],
  size_beam_16: ["beam-16"],
  size_beam_18: ["beam-18"],
  size_beam_20: ["beam-20"],
  size_beam_22: ["beam-22"],
  size_beam_24: ["beam-24"],
  size_beam_27: ["beam-27"],
  size_beam_30: ["beam-30"],

  // ── میلگرد (Rebar) ──
  "rebar_ribbed-rebar-price": ["ribbed-rebar"],
  "rebar_alloy-rebar-price": ["alloy-rebar"],
  "rebar_coiled-rebar-price": ["coiled-rebar"],
  "rebar_ladder-rebar-price": ["ladder-rebar"],
  "rebar_plain-rebar-price": ["plain-rebar"],
  "rebar_stirrup-rebar-price": ["stirrup"],
  "rebar_trans-rebar-price": ["trans-rebar"],

  // ── میلگرد بر اساس سایز ──
  size_rebar_8: ["rebar-8"],
  size_rebar_10: ["rebar-10"],
  size_rebar_12: ["rebar-12"],
  size_rebar_14: ["rebar-14"],
  size_rebar_16: ["rebar-16"],
  size_rebar_18: ["rebar-18"],
  size_rebar_20: ["rebar-20"],
  size_rebar_22: ["rebar-22"],
  size_rebar_24: ["rebar-24"],
  size_rebar_25: ["rebar-25"],
  size_rebar_26: ["rebar-26"],
  size_rebar_28: ["rebar-28"],
  size_rebar_30: ["rebar-30"],
  size_rebar_32: ["rebar-32"],
  size_rebar_34: ["rebar-34"],
  size_rebar_36: ["rebar-36"],
  size_rebar_38: ["rebar-38"],
  size_rebar_40: ["rebar-40"],

  // ── لوله (Pipes) ──
  "metal-pipe_galvanized-pipe-price": ["galvanized-pipe"],
  "metal-pipe_industrial-pipe-price": ["industrial-pipe"],
  "metal-pipe_manisman-pipe-price": ["manisman-pipe"],
  "metal-pipe_scaffolding-pipe-price": ["scaffolding-pipe"],
  "metal-pipe_stainless-steel-furniture-pipe-price": ["furniture-pipe"],
  "metal-pipe_steel-gas-pipe-price": ["gas-pipe"],
  "metal-pipe_steel-spiral-pipe-price": ["spiral-pipe"],
  "metal-pipe_well-casing-pipe-price": ["casing-pipe"],

  // ── پروفیل و قوطی ──
  "steel-profile-square-tube_c-purlin-price": ["c-profile"],
  "steel-profile-square-tube_column-box-square-tube-price": ["column-profile"],
  "steel-profile-square-tube_door-widow-profile-price": ["door-window-profile"],
  "steel-profile-square-tube_flashing-profile-price": ["flashing-profile"],
  "steel-profile-square-tube_furniture-square-tube-price": [
    "furniture-profile",
  ],
  "steel-profile-square-tube_galvanized-square-tube-price": [
    "galvanized-profile",
  ],
  "steel-profile-square-tube_industrial-square-tube-price": [
    "industrial-profile",
  ],
  "steel-profile-square-tube_patterned-profile-price": ["patterned-profile"],
  "steel-profile-square-tube_z-purlin-price": ["z-profile"],

  // ── ورق (Sheets) ──
  "steel-sheet_acid-wash-steel-sheet-price": ["acid-washed-sheet"],
  "steel-sheet_aluminum-sheet-price": ["aluminum-sheet"],
  "steel-sheet_galvanized-sheet-price": ["galvanized-sheet"],
  "steel-sheet_st-52": ["st52-sheet"],
  "steel-sheet_stainless-steel-sheet-price": ["stainless-sheet"],
  "steel-sheet_steel-belts-price": ["steel-belt"],
  "steel-sheet_steel-black-sheet-price": ["black-sheet"],
  "steel-sheet_steel-color-coated-sheet-price": ["colored-sheet"],
  "steel-sheet_steel-corrugated-sheet-price": ["corrugated-sheet"],
  "steel-sheet_steel-deck-sheet-price": ["deck-sheet"],
  "steel-sheet_steel-oil-sheet-price": ["oil-sheet"],

  // ── نبشی، ناودانی، سپری ──
  "steel-t-bars-studs-angles_steel-angle-price": ["steel-angle"],
  "steel-t-bars-studs-angles_steel-stud-price": ["steel-stud"],
  "steel-t-bars-studs-angles_steel-t-bar-price": ["steel-t-bar"],

  // ── محصولات سیمی ──
  "steel-wire-products_barbed-wire-price_circular-barbed-wire": [
    "circular-barbed-wire",
  ],
  "steel-wire-products_barbed-wire-price_circular-razor-barbed-wire": [
    "razor-barbed-wire",
  ],
  "steel-wire-products_barbed-wire-price_linear-barbed-wire": [
    "linear-barbed-wire",
  ],
  "steel-wire-products_steel-fence-post-price_one-end-bent-fence-post": [
    "one-end-bent-fence-post",
  ],
  "steel-wire-products_steel-fence-post-price_simple-steel-fence-post": [
    "simple-fence-post",
  ],
  "steel-wire-products_steel-fence-post-price_two-end-bent-fence-post": [
    "two-end-bent-fence-post",
  ],
  "steel-wire-products_steel-truss-price": ["steel-truss"],
  "steel-wire-products_steel-wire-mesh-price_chicken-wire-mesh": [
    "chicken-wire",
  ],
  "steel-wire-products_steel-wire-mesh-price_crimped-wire-mesh": [
    "crimped-wire",
  ],
  "steel-wire-products_steel-wire-mesh-price_gabion-mesh": ["gabion-mesh"],
  "steel-wire-products_steel-wire-mesh-price_hexagonal-wire-mesh": [
    "hexagonal-wire",
  ],
  "steel-wire-products_steel-wire-mesh-price_steel-fence-mesh": ["fence-mesh"],
  "steel-wire-products_steel-wire-price": ["steel-wire"],
  "steel-wire-products_steel-zig-zag-rebar-price": ["zig-zag-rebar"],

  // ── شمش و مواد اولیه ──
  "steel-ingots_alloy-ingot-price": ["alloy-ingot"],
  "steel-ingots_steel-ingot-price": ["steel-ingot"],
  "steel-basic-materials_ferro-alloy-price": ["ferro-alloy"],
  "steel-basic-materials_sponge-iron-price": ["sponge-iron"],
};

// =============================================================================
// 2. UTILITY FUNCTIONS
// =============================================================================

/**
 * ارقام فارسی/عربی → لاتین
 */
function faToEn(str) {
  if (!str) return "";
  return String(str)
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660));
}

/**
 * نرمال‌سازی رشته — حذف فاصله اضافه، نیم‌فاصله، trim
 */
function norm(str) {
  if (!str) return "";
  return faToEn(String(str))
    .replace(/[\u200c\u200b\u00a0]/g, " ") // نیم‌فاصله → فاصله
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * پارس قیمت از رشته فارسی
 * "104,545" → 104545 | "تماس بگیرید" → 0
 */
function parsePrice(str) {
  if (!str) return 0;
  const cleaned = faToEn(String(str)).replace(/[,،\s]/g, "");
  const num = parseInt(cleaned, 10);
  return isNaN(num) || num <= 0 ? 0 : num;
}

/**
 * نرمال‌سازی سایز — حذف واحد، تبدیل ارقام
 * "10 میلی‌متر" → "10" | "1/2 اینچ" → "1/2"
 */
function normalizeSize(str) {
  if (!str) return "";
  let s = norm(str);
  // حذف واحدها
  s = s.replace(
    /\s*(میلی\s*متر|میلیمتر|سانتی\s*متر|سانتیمتر|اینچ|mm|cm|inch|متر|m)\s*/gi,
    "",
  );
  s = s.trim();
  return s;
}

/**
 * نرمال‌سازی وزن — فقط عدد
 */
function normalizeWeight(str) {
  if (!str) return "";
  const s = norm(str).replace(/[^\d.]/g, "");
  return s;
}

/**
 * استخراج نام فایل بدون تاریخ و پسوند
 * "beam_h-beam-price_2026-03-14_00-24.json" → "beam_h-beam-price"
 */
function cleanFileName(fileName) {
  return fileName
    .replace(/\.json$/i, "")
    .replace(/_\d{4}-\d{2}-\d{2}_\d{2}-\d{2}$/, "");
}

// =============================================================================
// 3. HEADER FIELD EXTRACTOR — تبدیل هِدِر فارسی به نام فیلد استاندارد
// =============================================================================
/**
 * از آرایه headers، یک map از field-type → header-name می‌سازد
 * مثلاً ["ردیف", "سایز", "وزن", "قیمت (تومان)"]
 * → { price: "قیمت (تومان)", size: "سایز", weight: "وزن" }
 */
function mapHeaders(headers) {
  const map = {};
  for (const h of headers) {
    const n = norm(h).toLowerCase();
    if (n.includes("قیمت") || n.includes("price")) {
      map.price = h;
    } else if (n.includes("سایز") && !n.includes("لوله") && !map.size) {
      map.size = h;
    } else if (n.includes("سایز لوله") && n.includes("mm")) {
      map.sizeMM = h;
    } else if (n.includes("سایز لوله") && n.includes("inch")) {
      map.sizeInch = h;
    } else if (n.includes("سایز") && !map.size && !map.sizeMM) {
      map.size = h;
    } else if (n.includes("ضخامت") || n.includes("thickness")) {
      map.thickness = h;
    } else if (n.includes("وزن") || n.includes("weight")) {
      map.weight = h;
    } else if (
      (n.includes("طول") || n.includes("length")) &&
      !n.includes("سایز")
    ) {
      map.length = h;
    } else if (n.includes("واحد") || n.includes("unit")) {
      map.unit = h;
    } else if (n.includes("عرض") || n.includes("width")) {
      map.width = h;
    } else if (
      n.includes("نوع") ||
      n.includes("نام") ||
      n.includes("شرح") ||
      n.includes("محصول")
    ) {
      map.productName = h;
    } else if (n.includes("بارگیری")) {
      map.loadingPlace = h;
    } else if (n.includes("استاندارد") || n.includes("standard")) {
      map.standard = h;
    } else if (n.includes("رنگ") || n.includes("color")) {
      map.color = h;
    } else if (
      n.includes("آلیاژ") ||
      n.includes("alloy") ||
      n.includes("گرید") ||
      n.includes("grade")
    ) {
      map.grade = h;
    } else if (n.includes("حالت") || n.includes("state")) {
      map.state = h;
    } else if (n === "ردیف") {
      map.rowIndex = h;
    }
  }

  // Fallback: اگر size پیدا نشد ولی sizeMM هست
  if (!map.size && map.sizeMM) {
    map.size = map.sizeMM;
  }

  return map;
}

/**
 * استخراج مقادیر از یک ردیف JSON بر اساس header map
 */
function extractRowData(row, headerMap) {
  const data = {};
  if (headerMap.price) data.price = parsePrice(row[headerMap.price]);
  if (headerMap.size) data.size = normalizeSize(row[headerMap.size]);
  if (headerMap.sizeMM) data.sizeMM = normalizeSize(row[headerMap.sizeMM]);
  if (headerMap.sizeInch)
    data.sizeInch = normalizeSize(row[headerMap.sizeInch]);
  if (headerMap.thickness)
    data.thickness = norm(row[headerMap.thickness]).replace(/[^\d.\/]/g, "");
  if (headerMap.weight) data.weight = normalizeWeight(row[headerMap.weight]);
  if (headerMap.length)
    data.length = norm(row[headerMap.length]).replace(/[^\d.]/g, "");
  if (headerMap.width)
    data.width = norm(row[headerMap.width]).replace(/[^\d.]/g, "");
  if (headerMap.unit) data.unit = norm(row[headerMap.unit]);
  if (headerMap.productName)
    data.productName = norm(row[headerMap.productName]);
  if (headerMap.loadingPlace)
    data.loadingPlace = norm(row[headerMap.loadingPlace]);
  if (headerMap.standard) data.standard = norm(row[headerMap.standard]);
  if (headerMap.grade) data.grade = norm(row[headerMap.grade]);
  if (headerMap.color) data.color = norm(row[headerMap.color]);
  if (headerMap.state) data.state = norm(row[headerMap.state]);
  return data;
}

// =============================================================================
// 4. FACTORY EXTRACTOR — استخراج نام کارخانه از عنوان جدول
// =============================================================================

/**
 * نام کارخانه را از عنوان جدول JSON استخراج می‌کند
 * با مقایسه با لیست کارخانه‌های شناخته‌شده از دیتابیس
 *
 * @param {string} tableName - عنوان جدول (مثلاً "قیمت تیرآهن ذوب آهن")
 * @param {string[]} knownFactories - لیست کارخانه‌ها از DB
 * @returns {string} نام کارخانه یا ""
 */
function extractFactoryFromTableName(tableName, knownFactories) {
  if (!tableName) return "";
  const normalized = norm(tableName);

  // مرتب‌سازی بر اساس طول (بلندترین اول — برای جلوگیری از تطبیق جزئی)
  const sorted = [...knownFactories]
    .filter((f) => f && f.trim().length > 1)
    .sort((a, b) => b.length - a.length);

  for (const factory of sorted) {
    if (normalized.includes(factory)) {
      return factory;
    }
  }

  return "";
}

// =============================================================================
// 5. PRODUCT MATCHING ENGINE — موتور تطبیق محصول
// =============================================================================

/**
 * ساخت ایندکس محصولات برای جستجوی سریع
 * key: categorySlug → value: Product[]
 */
function buildProductIndex(products) {
  const index = {};
  for (const p of products) {
    const slug = p.categorySlug;
    if (!slug) continue;
    if (!index[slug]) index[slug] = [];
    index[slug].push(p);
  }
  return index;
}

/**
 * امتیازدهی تطبیق بین یک ردیف JSON و یک محصول DB
 * هرچه امتیاز بیشتر → تطبیق بهتر
 */
function matchScore(product, rowData, factory) {
  let score = 0;
  let details = [];

  // ── سایز (بیشترین اهمیت) ──
  const pSize = norm(product.size);
  const rSize = rowData.size || rowData.sizeMM || "";

  if (pSize && rSize) {
    if (pSize === rSize) {
      score += 100;
      details.push(`size=${pSize}✓`);
    } else {
      // بررسی تطبیق جزئی (مثلاً "14" با "14.0")
      const pNum = parseFloat(pSize);
      const rNum = parseFloat(rSize);
      if (!isNaN(pNum) && !isNaN(rNum) && pNum === rNum) {
        score += 90;
        details.push(`size≈${pSize}✓`);
      } else {
        score -= 200; // سایز مطابقت ندارد — جریمه سنگین
        details.push(`size✗(${pSize}≠${rSize})`);
      }
    }
  }

  // ── کارخانه ──
  const pFactory = norm(product.factory);
  const rFactory = norm(factory);

  if (pFactory && rFactory) {
    if (
      pFactory === rFactory ||
      pFactory.includes(rFactory) ||
      rFactory.includes(pFactory)
    ) {
      score += 80;
      details.push(`factory=${pFactory}✓`);
    } else {
      score -= 150; // کارخانه مطابقت ندارد — جریمه
      details.push(`factory✗(${pFactory}≠${rFactory})`);
    }
  } else if (!pFactory && !rFactory) {
    // هر دو خالی — مشکلی نیست
    score += 10;
  } else if (pFactory && !rFactory) {
    // محصول کارخانه دارد ولی ردیف ندارد — نمی‌توانیم مطمئن باشیم
    score += 0;
  } else if (!pFactory && rFactory) {
    // محصول کارخانه ندارد ولی ردیف دارد — ممکن است مطابقت کند
    score += 5;
  }

  // ── وزن ──
  const pWeight = normalizeWeight(product.weight);
  const rWeight = rowData.weight || "";
  if (pWeight && rWeight) {
    if (pWeight === rWeight) {
      score += 50;
      details.push(`weight=${pWeight}✓`);
    } else {
      const pw = parseFloat(pWeight);
      const rw = parseFloat(rWeight);
      if (!isNaN(pw) && !isNaN(rw) && pw === rw) {
        score += 45;
        details.push(`weight≈${pWeight}✓`);
      } else {
        score -= 30;
        details.push(`weight✗`);
      }
    }
  }

  // ── ضخامت ──
  const pThick = norm(product.thickness);
  const rThick = rowData.thickness || "";
  if (pThick && rThick) {
    if (pThick === rThick) {
      score += 60;
      details.push(`thick=${pThick}✓`);
    } else {
      score -= 40;
      details.push(`thick✗(${pThick}≠${rThick})`);
    }
  }

  // ── طول ──
  const pLen = norm(product.length).replace(/[^\d.]/g, "");
  const rLen = rowData.length || "";
  if (pLen && rLen) {
    if (pLen === rLen) {
      score += 30;
      details.push(`len=${pLen}✓`);
    } else {
      const pl = parseFloat(pLen);
      const rl = parseFloat(rLen);
      if (!isNaN(pl) && !isNaN(rl) && pl === rl) {
        score += 25;
        details.push(`len≈✓`);
      }
    }
  }

  // ── عرض ──
  const pWidth = norm(product.width).replace(/[^\d.]/g, "");
  const rWidth = rowData.width || "";
  if (pWidth && rWidth) {
    if (pWidth === rWidth) {
      score += 40;
      details.push(`width=${pWidth}✓`);
    } else {
      score -= 30;
      details.push(`width✗`);
    }
  }

  return { score, details: details.join(" | ") };
}

/**
 * پیدا کردن بهترین محصول منطبق برای یک ردیف JSON
 *
 * @param {Object[]} candidates - محصولات همان دسته‌بندی
 * @param {Object} rowData - داده استخراج‌شده از ردیف
 * @param {string} factory - کارخانه استخراج‌شده از نام جدول
 * @returns {{ product, score, details } | null}
 */
function findBestMatch(candidates, rowData, factory) {
  if (!candidates || candidates.length === 0) return null;

  let best = null;
  let bestScore = -Infinity;
  let secondScore = -Infinity;

  for (const product of candidates) {
    const result = matchScore(product, rowData, factory);
    if (result.score > bestScore) {
      secondScore = bestScore;
      bestScore = result.score;
      best = { product, score: result.score, details: result.details };
    } else if (result.score > secondScore) {
      secondScore = result.score;
    }
  }

  // ── قوانین پذیرش ──
  // 1. امتیاز باید مثبت باشد
  if (!best || bestScore <= 0) return null;

  // 2. باید حداقل سایز یا ضخامت مطابقت داشته باشد (امتیاز >= 60)
  if (bestScore < 60) return null;

  // 3. فاصله با دومین کاندیدا باید کافی باشد (جلوگیری از ابهام)
  const gap = bestScore - secondScore;
  if (gap < 20 && candidates.length > 1) {
    // ابهام — دو محصول خیلی شبیه هستند
    if (VERBOSE) {
      console.log(
        `    ⚠️  ابهام در تطبیق: best=${bestScore} vs second=${secondScore} (gap=${gap})`,
      );
    }
    return null;
  }

  return best;
}

// =============================================================================
// 6. MAIN PROCESSING PIPELINE
// =============================================================================

async function main() {
  const startTime = Date.now();

  console.log("═".repeat(70));
  console.log("🏗️  Steel Price Updater v6.0 — Data-Aware Matching Engine");
  console.log(`📅 ${new Date().toLocaleString("fa-IR")}`);
  console.log(
    `🔧 Mode: ${DRY_RUN ? "🟡 DRY-RUN (بدون تغییر — برای اجرا: --apply)" : "🔴 LIVE — تغییرات اعمال می‌شوند"}`,
  );
  console.log("═".repeat(70));

  // ═══════════════════════════════════════════════════════════════════════
  // STEP 1: اتصال به دیتابیس و بارگذاری تمام محصولات
  // ═══════════════════════════════════════════════════════════════════════
  console.log("\n🔌 اتصال به MongoDB...");
  await mongoose.connect(MONGO_URI);
  console.log("✅ اتصال برقرار شد.");

  // بارگذاری تمام محصولات (۳۰۷۹ محصول — کاملاً قابل قبول در حافظه)
  console.log("📦 بارگذاری تمام محصولات...");
  const allProducts = await Product.find({}).lean();
  console.log(`   → ${allProducts.length.toLocaleString()} محصول بارگذاری شد.`);

  // بارگذاری لیست کارخانه‌ها
  const knownFactories = [
    ...new Set(allProducts.map((p) => norm(p.factory)).filter(Boolean)),
  ];
  console.log(`   → ${knownFactories.length} کارخانه شناسایی شد.`);

  // بارگذاری لیست categorySlug ها
  const knownSlugs = new Set(
    allProducts.map((p) => p.categorySlug).filter(Boolean),
  );
  console.log(`   → ${knownSlugs.size} دسته‌بندی (categorySlug) شناسایی شد.`);

  // ساخت ایندکس محصولات
  const productIndex = buildProductIndex(allProducts);

  // ═══════════════════════════════════════════════════════════════════════
  // ═══════════════════════════════════════════════════════════════════════
  // STEP 2: اعتبارسنجی نگاشت فایل‌ها (FILE_TO_SLUGS)
  // ═══════════════════════════════════════════════════════════════════════
  console.log("\n📂 بارگذاری فایل‌های JSON...");

  if (!fs.existsSync(JSON_DIR)) {
    console.error(`❌ پوشه ${JSON_DIR} یافت نشد!`);
    await mongoose.disconnect();
    process.exit(1);
  }

  const jsonFiles = fs
    .readdirSync(JSON_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();

  console.log(`   → ${jsonFiles.length} فایل JSON یافت شد.`);

  // اعتبارسنجی نگاشت
  const unmappedFiles = [];
  const invalidSlugFiles = [];

  for (const file of jsonFiles) {
    const base = cleanFileName(file);
    const slugs = FILE_TO_SLUGS[base];
    if (!slugs) {
      unmappedFiles.push(base);
    } else {
      for (const slug of slugs) {
        if (!knownSlugs.has(slug)) {
          invalidSlugFiles.push({ file: base, slug });
        }
      }
    }
  }

  if (unmappedFiles.length > 0) {
    console.log(
      `\n⚠️  ${unmappedFiles.length} فایل بدون نگاشت (نادیده گرفته می‌شوند):`,
    );
    for (const f of unmappedFiles) {
      console.log(`     ❓ ${f}`);
    }
  }

  if (invalidSlugFiles.length > 0) {
    console.log(
      `\n⚠️  ${invalidSlugFiles.length} نگاشت با slug ناشناخته در دیتابیس:`,
    );
    for (const { file, slug } of invalidSlugFiles) {
      console.log(`     ❓ ${file} → "${slug}" (در DB وجود ندارد)`);
    }
  }

  // ═══════════════════════════════════════════════════════════════════════
  // STEP 3: پردازش فایل‌ها و تطبیق محصولات
  // ═══════════════════════════════════════════════════════════════════════
  console.log("\n" + "─".repeat(70));
  console.log("🔄 شروع پردازش فایل‌ها...");
  console.log("─".repeat(70));

  // آمار کلی
  const stats = {
    filesProcessed: 0,
    filesSkipped: 0,
    tablesProcessed: 0,
    totalRowsParsed: 0,
    totalMatched: 0,
    totalUpdated: 0,
    totalSkippedAmbiguous: 0,
    totalSkippedNoMatch: 0,
    totalSkippedZeroPrice: 0,
    totalSkippedSamePrice: 0,
    errors: [],
    updatedProductIds: new Set(), // جلوگیری از آپدیت تکراری
    perCategory: {}, // آمار به تفکیک دسته‌بندی
  };

  // آرایه آپدیت‌ها برای بررسی نهایی قبل از اعمال
  const pendingUpdates = [];

  for (const file of jsonFiles) {
    const base = cleanFileName(file);
    const slugs = FILE_TO_SLUGS[base];

    // ── فایل بدون نگاشت → رد ──
    if (!slugs) {
      stats.filesSkipped++;
      continue;
    }

    // ── بارگذاری JSON ──
    let jsonData;
    try {
      const raw = fs.readFileSync(path.join(JSON_DIR, file), "utf-8");
      jsonData = JSON.parse(raw);
    } catch (err) {
      stats.errors.push({ file, error: `JSON parse error: ${err.message}` });
      stats.filesSkipped++;
      continue;
    }

    // ── اعتبارسنجی ساختار ──
    if (
      !jsonData.data ||
      !Array.isArray(jsonData.data.tables) ||
      jsonData.data.tables.length === 0
    ) {
      // ساختار جایگزین: شاید tables مستقیماً در root باشد
      if (Array.isArray(jsonData.tables) && jsonData.tables.length > 0) {
        jsonData = { data: jsonData };
      } else {
        if (VERBOSE) {
          console.log(`   ⏭️  ${base}: ساختار tables[] یافت نشد → رد`);
        }
        stats.filesSkipped++;
        continue;
      }
    }

    const tables = jsonData.data.tables;
    stats.filesProcessed++;

    if (VERBOSE) {
      console.log(
        `\n📄 ${base} → slugs: [${slugs.join(", ")}] | جداول: ${tables.length}`,
      );
    }

    // ── جمع‌آوری کاندیداهای DB برای تمام slugها ──
    let candidates = [];
    for (const slug of slugs) {
      const products = productIndex[slug];
      if (products) {
        candidates = candidates.concat(products);
      }
    }

    if (candidates.length === 0) {
      if (VERBOSE) {
        console.log(
          `   ⚠️  هیچ محصولی در DB برای slugs=[${slugs.join(", ")}] یافت نشد.`,
        );
      }
      stats.filesSkipped++;
      continue;
    }

    if (VERBOSE) {
      console.log(`   → ${candidates.length} محصول کاندیدا در DB`);
    }

    // ── پردازش هر جدول ──
    for (const table of tables) {
      if (
        !table.rows ||
        !Array.isArray(table.rows) ||
        table.rows.length === 0
      ) {
        continue;
      }

      if (
        !table.headers ||
        !Array.isArray(table.headers) ||
        table.headers.length === 0
      ) {
        // تلاش برای استخراج هدرها از کلیدهای اولین ردیف
        if (table.rows.length > 0 && typeof table.rows[0] === "object") {
          table.headers = Object.keys(table.rows[0]);
        } else {
          continue;
        }
      }

      stats.tablesProcessed++;

      // ── نگاشت هدرها ──
      const headerMap = mapHeaders(table.headers);

      if (!headerMap.price) {
        if (VERBOSE) {
          console.log(
            `   ⚠️  جدول "${table.name || table.index}": ستون قیمت یافت نشد → رد`,
          );
        }
        continue;
      }

      // ── استخراج کارخانه از نام جدول ──
      const tableFactory = extractFactoryFromTableName(
        table.name || "",
        knownFactories,
      );

      if (VERBOSE) {
        console.log(
          `   📊 جدول: "${table.name || "بدون نام"}" | کارخانه: "${tableFactory || "—"}" | ردیف‌ها: ${table.rows.length} | هدرها: [${table.headers.join(", ")}]`,
        );
      }

      // ── پردازش هر ردیف ──
      for (const row of table.rows) {
        stats.totalRowsParsed++;

        // استخراج داده‌های ردیف
        const rowData = extractRowData(row, headerMap);

        // ── فیلتر: قیمت صفر ──
        if (!rowData.price || rowData.price <= 0) {
          stats.totalSkippedZeroPrice++;
          continue;
        }

        // ── فیلتر: سایز یا ضخامت باید وجود داشته باشد ──
        if (!rowData.size && !rowData.thickness && !rowData.sizeMM) {
          if (VERBOSE) {
            console.log(
              `      ⏭️  ردیف بدون سایز/ضخامت → رد (price=${rowData.price})`,
            );
          }
          continue;
        }

        // ── تطبیق ──
        // ابتدا کاندیداهایی که قبلاً آپدیت نشده‌اند
        const availableCandidates = candidates.filter(
          (c) => !stats.updatedProductIds.has(c._id.toString()),
        );

        const match = findBestMatch(availableCandidates, rowData, tableFactory);

        if (!match) {
          stats.totalSkippedNoMatch++;
          if (VERBOSE) {
            console.log(
              `      ❌ تطبیق ناموفق: size=${rowData.size || "—"} thick=${rowData.thickness || "—"} weight=${rowData.weight || "—"} factory=${tableFactory || "—"} price=${rowData.price}`,
            );
          }
          continue;
        }

        stats.totalMatched++;

        const product = match.product;
        const productId = product._id.toString();

        // ── بررسی: قیمت تغییر کرده؟ ──
        if (product.price === rowData.price) {
          stats.totalSkippedSamePrice++;
          stats.updatedProductIds.add(productId); // ثبت به عنوان مدیریت‌شده
          if (VERBOSE) {
            console.log(
              `      ⚪ قیمت تغییر نکرده: ${product.name} (${rowData.price} تومان)`,
            );
          }
          continue;
        }

        // ── ثبت آپدیت ──
        pendingUpdates.push({
          productId: product._id,
          productName: product.name,
          categorySlug: product.categorySlug,
          factory: product.factory,
          size: product.size,
          oldPrice: product.price,
          newPrice: rowData.price,
          matchScore: match.score,
          matchDetails: match.details,
          sourceFile: file,
          sourceTable: table.name || `table-${table.index}`,
        });

        stats.updatedProductIds.add(productId);

        // آمار به تفکیک دسته
        const catKey = product.categorySlug || "unknown";
        if (!stats.perCategory[catKey]) {
          stats.perCategory[catKey] = { matched: 0, updated: 0 };
        }
        stats.perCategory[catKey].updated++;
      }
    }
  }

  // ═══════════════════════════════════════════════════════════════════════
  // STEP 4: بررسی ایمنی (Safety Checks) قبل از اعمال
  // ═══════════════════════════════════════════════════════════════════════
  console.log("\n" + "═".repeat(70));
  console.log("🛡️  بررسی ایمنی آپدیت‌ها...");
  console.log("═".repeat(70));

  // ── چک ۱: تعداد کل آپدیت‌ها ──
  const MAX_TOTAL_UPDATES = 2500;
  if (pendingUpdates.length > MAX_TOTAL_UPDATES) {
    console.error(
      `\n🚨 تعداد آپدیت‌ها (${pendingUpdates.length}) بیش از حد مجاز (${MAX_TOTAL_UPDATES}) است!`,
    );
    console.error("   این ممکن است نشانه باگ باشد. اسکریپت متوقف شد.");
    await mongoose.disconnect();
    process.exit(1);
  }
  console.log(
    `   ✅ تعداد کل آپدیت‌ها: ${pendingUpdates.length} (حداکثر مجاز: ${MAX_TOTAL_UPDATES})`,
  );

  // ── چک ۲: بررسی آپدیت تکراری (یک محصول نباید دوبار آپدیت شود) ──
  const idCounts = {};
  for (const u of pendingUpdates) {
    const id = u.productId.toString();
    idCounts[id] = (idCounts[id] || 0) + 1;
  }
  const duplicateUpdates = Object.entries(idCounts).filter(
    ([, count]) => count > 1,
  );
  if (duplicateUpdates.length > 0) {
    console.error(
      `\n🚨 ${duplicateUpdates.length} محصول بیش از یک‌بار هدف آپدیت قرار گرفته!`,
    );
    for (const [id, count] of duplicateUpdates.slice(0, 5)) {
      const ups = pendingUpdates.filter((u) => u.productId.toString() === id);
      console.error(
        `     ID: ${id} × ${count} | prices: ${ups.map((u) => u.newPrice).join(", ")}`,
      );
    }
    console.error("   اسکریپت متوقف شد. لطفاً بررسی کنید.");
    await mongoose.disconnect();
    process.exit(1);
  }
  console.log("   ✅ هیچ محصولی بیش از یک‌بار آپدیت نمی‌شود.");

  // ── چک ۳: بررسی تغییرات غیرعادی قیمت (بیش از ±500%) ──
  const suspiciousUpdates = pendingUpdates.filter((u) => {
    if (u.oldPrice <= 0) return false; // محصول بدون قیمت قبلی
    const ratio = u.newPrice / u.oldPrice;
    return ratio > 5 || ratio < 0.2;
  });

  if (suspiciousUpdates.length > 0) {
    console.log(
      `\n⚠️  ${suspiciousUpdates.length} آپدیت با تغییر قیمت غیرعادی (±500%):`,
    );
    for (const u of suspiciousUpdates.slice(0, 10)) {
      const ratio = ((u.newPrice / u.oldPrice) * 100).toFixed(0);
      console.log(
        `     ⚠️  ${u.productName} | ${u.oldPrice.toLocaleString()} → ${u.newPrice.toLocaleString()} (${ratio}%) | score: ${u.matchScore}`,
      );
    }

    // اگر بیش از ۱۰٪ آپدیت‌ها مشکوک باشند → متوقف شو
    const suspiciousRatio = suspiciousUpdates.length / pendingUpdates.length;
    if (suspiciousRatio > 0.1) {
      console.error(
        `\n🚨 ${(suspiciousRatio * 100).toFixed(1)}% آپدیت‌ها مشکوک هستند (بیش از 10%). اسکریپت متوقف شد.`,
      );
      await mongoose.disconnect();
      process.exit(1);
    }
  } else {
    console.log("   ✅ هیچ تغییر قیمت غیرعادی یافت نشد.");
  }

  // ── چک ۴: Spot-Check — بررسی تعداد آپدیت به تفکیک دسته ──
  const MAX_PER_CATEGORY = 500;
  const catBreakdown = {};
  for (const u of pendingUpdates) {
    const cat = u.categorySlug || "unknown";
    catBreakdown[cat] = (catBreakdown[cat] || 0) + 1;
  }

  let spotCheckFailed = false;
  for (const [cat, count] of Object.entries(catBreakdown)) {
    if (count > MAX_PER_CATEGORY) {
      console.error(
        `\n🚨 دسته "${cat}" با ${count} آپدیت — بیش از حد مجاز (${MAX_PER_CATEGORY}). ممکن است باگ باشد.`,
      );
      spotCheckFailed = true;
    }
  }

  if (spotCheckFailed) {
    console.error("   اسکریپت متوقف شد.");
    await mongoose.disconnect();
    process.exit(1);
  }
  console.log(`   ✅ بررسی Spot-Check دسته‌ای — تمام دسته‌ها در محدوده مجاز.`);

  // ═══════════════════════════════════════════════════════════════════════
  // STEP 5: نمایش خلاصه قبل از اعمال
  // ═══════════════════════════════════════════════════════════════════════
  console.log("\n" + "═".repeat(70));
  console.log("📊 خلاصه پردازش");
  console.log("═".repeat(70));

  console.log(`   فایل‌های پردازش‌شده:      ${stats.filesProcessed}`);
  console.log(`   فایل‌های رد شده:          ${stats.filesSkipped}`);
  console.log(`   جداول پردازش‌شده:         ${stats.tablesProcessed}`);
  console.log(`   ردیف‌های خوانده‌شده:       ${stats.totalRowsParsed}`);
  console.log(`   تطبیق موفق:              ${stats.totalMatched}`);
  console.log(`   رد شده (ابهام):           ${stats.totalSkippedAmbiguous}`);
  console.log(`   رد شده (بدون تطبیق):      ${stats.totalSkippedNoMatch}`);
  console.log(`   رد شده (قیمت صفر):        ${stats.totalSkippedZeroPrice}`);
  console.log(`   رد شده (قیمت تکراری):     ${stats.totalSkippedSamePrice}`);
  console.log("─".repeat(40));
  console.log(`   ✏️  آپدیت‌های آماده اعمال:    ${pendingUpdates.length}`);

  // نمایش آمار به تفکیک دسته
  if (Object.keys(catBreakdown).length > 0) {
    console.log("\n   📋 آمار به تفکیک دسته‌بندی:");
    const sortedCats = Object.entries(catBreakdown).sort(
      ([, a], [, b]) => b - a,
    );
    for (const [cat, count] of sortedCats) {
      console.log(`      ${cat.padEnd(30)} ${count} آپدیت`);
    }
  }

  // نمایش نمونه آپدیت‌ها
  if (pendingUpdates.length > 0) {
    console.log("\n   🔍 نمونه آپدیت‌ها (حداکثر ۱۰ مورد):");
    for (const u of pendingUpdates.slice(0, 10)) {
      console.log(
        `      ${u.productName || "—"} | ${u.factory || "—"} | size=${u.size || "—"} | ${(u.oldPrice || 0).toLocaleString()} → ${u.newPrice.toLocaleString()} | score=${u.matchScore} | ${u.matchDetails}`,
      );
    }
  }

  // ═══════════════════════════════════════════════════════════════════════
  // STEP 6: اعمال آپدیت‌ها (یا فقط نمایش در DRY-RUN)
  // ═══════════════════════════════════════════════════════════════════════
  if (DRY_RUN) {
    console.log("\n" + "═".repeat(70));
    console.log("🟡 DRY-RUN: هیچ تغییری اعمال نشد. برای اجرای واقعی:");
    console.log("   node updatePrices.js --apply");
    console.log("═".repeat(70));
  } else {
    console.log("\n" + "═".repeat(70));
    console.log("🔴 اعمال آپدیت‌ها در دیتابیس...");
    console.log("═".repeat(70));

    let successCount = 0;
    let failCount = 0;
    const now = new Date();

    for (let i = 0; i < pendingUpdates.length; i++) {
      const u = pendingUpdates[i];

      try {
        const result = await Product.updateOne(
          { _id: u.productId },
          {
            $set: {
              price: u.newPrice,
              priceStr: u.newPrice.toLocaleString("fa-IR"),
              priceUnit: "تومان",
              priceUpdatedAt: now,
              "source.fileName": u.sourceFile,
              "source.tableName": u.sourceTable,
            },
          },
        );

        if (result.modifiedCount === 1) {
          successCount++;
          if (VERBOSE) {
            console.log(
              `   ✅ [${i + 1}/${pendingUpdates.length}] ${u.productName} → ${u.newPrice.toLocaleString()}`,
            );
          }
        } else {
          failCount++;
          console.log(
            `   ⚠️  [${i + 1}/${pendingUpdates.length}] ${u.productName} — modifiedCount=0 (شاید قبلاً بروز شده)`,
          );
        }
      } catch (err) {
        failCount++;
        stats.errors.push({
          file: u.sourceFile,
          error: `Update failed for ${u.productId}: ${err.message}`,
        });
        console.error(
          `   ❌ [${i + 1}/${pendingUpdates.length}] خطا: ${u.productName} — ${err.message}`,
        );
      }

      // نمایش پیشرفت هر ۱۰۰ تا
      if ((i + 1) % 100 === 0) {
        console.log(
          `   ⏳ پیشرفت: ${i + 1}/${pendingUpdates.length} (${successCount} موفق, ${failCount} خطا)`,
        );
      }
    }

    stats.totalUpdated = successCount;

    console.log("\n" + "─".repeat(40));
    console.log(`   ✅ آپدیت موفق:  ${successCount}`);
    console.log(`   ❌ آپدیت ناموفق: ${failCount}`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // STEP 7: گزارش خطاها
  // ═══════════════════════════════════════════════════════════════════════
  if (stats.errors.length > 0) {
    console.log("\n" + "═".repeat(70));
    console.log(`⚠️  ${stats.errors.length} خطا در طول اجرا:`);
    console.log("═".repeat(70));
    for (const err of stats.errors) {
      console.log(`   📄 ${err.file}: ${err.error}`);
    }
  }

  // ═══════════════════════════════════════════════════════════════════════
  // STEP 8: ذخیره گزارش
  // ═══════════════════════════════════════════════════════════════════════
  const reportFileName = `update-report_${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  const reportPath = path.join(__dirname, reportFileName);

  const report = {
    version: "6.0",
    runAt: new Date().toISOString(),
    mode: DRY_RUN ? "DRY-RUN" : "LIVE",
    stats: {
      filesProcessed: stats.filesProcessed,
      filesSkipped: stats.filesSkipped,
      tablesProcessed: stats.tablesProcessed,
      totalRowsParsed: stats.totalRowsParsed,
      totalMatched: stats.totalMatched,
      totalUpdated: DRY_RUN ? 0 : stats.totalUpdated,
      totalSkippedAmbiguous: stats.totalSkippedAmbiguous,
      totalSkippedNoMatch: stats.totalSkippedNoMatch,
      totalSkippedZeroPrice: stats.totalSkippedZeroPrice,
      totalSkippedSamePrice: stats.totalSkippedSamePrice,
      errorCount: stats.errors.length,
    },
    perCategory: catBreakdown,
    updates: pendingUpdates.map((u) => ({
      productId: u.productId,
      productName: u.productName,
      categorySlug: u.categorySlug,
      factory: u.factory,
      size: u.size,
      oldPrice: u.oldPrice,
      newPrice: u.newPrice,
      matchScore: u.matchScore,
      matchDetails: u.matchDetails,
      sourceFile: u.sourceFile,
      sourceTable: u.sourceTable,
    })),
    errors: stats.errors,
  };

  try {
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), "utf-8");
    console.log(`\n💾 گزارش ذخیره شد: ${reportFileName}`);
  } catch (err) {
    console.error(`\n❌ خطا در ذخیره گزارش: ${err.message}`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // DONE
  // ═══════════════════════════════════════════════════════════════════════
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

  console.log("\n" + "═".repeat(70));
  console.log(`✅ اجرا تمام شد در ${elapsed} ثانیه.`);
  console.log("═".repeat(70));

  await mongoose.disconnect();
  console.log("🔌 اتصال MongoDB قطع شد.\n");
}

// =============================================================================
// 7. ERROR HANDLER & ENTRY POINT
// =============================================================================

main().catch(async (err) => {
  console.error("\n" + "🚨".repeat(20));
  console.error("خطای غیرمنتظره:");
  console.error(err);
  console.error("🚨".repeat(20));

  try {
    await mongoose.disconnect();
  } catch (_) {
    // ignore
  }

  process.exit(1);
});
