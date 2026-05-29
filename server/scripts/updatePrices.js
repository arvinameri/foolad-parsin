const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

// ─────────────────────────────────────────────────────────────────────────────
// تنظیمات
// ─────────────────────────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/yourdb";
const JSON_DIR =
  process.env.JSON_DIR || path.join(__dirname, "..", "scraped-json");
const BATCH_SIZE = 500;

// ─────────────────────────────────────────────────────────────────────────────
// مدل Product — دقیقاً مثل seedProducts
// ─────────────────────────────────────────────
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, index: true },
    slug: { type: String, required: true, index: true },
    categorySlug: { type: String, required: true, index: true },
    categoryTitle: String,
    category: {
      level1: String,
      level2: String,
      level3: String,
      level4: String,
    },
    factory: { type: String, index: true },
    size: String,
    thickness: String,
    width: String,
    length: String,
    weight: String,
    standard: String,
    grade: String,
    alloy: String,
    state: String,
    color: String,
    mode: String,
    place: String,
    unit: String,
    price: { type: Number, default: 0, index: true },
    priceStr: String,
    priceUnit: { type: String, default: "تومان" },
    priceUpdatedAt: { type: Date, default: Date.now },
    extra_info: { type: Object, default: {} },
    source: {
      fileName: String,
      tableName: String,
      tableIndex: Number,
      rowIndex: Number,
      scrapedAt: String,
      url: String,
    },
    isActive: { type: Boolean, default: true },
    inStock: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false },
);

const Product = mongoose.model("Product", productSchema);

// ─────────────────────────────────────────────
// نگاشت فایل به دسته‌بندی — دقیقاً مثل seedProducts
// ─────────────────────────────────────────────
const FILE_CATEGORY_MAP = {
  "ورق-سیاه": { slug: "voragh-siah", title: "ورق سیاه", level2: "ورق" },
  "ورق-گالوانیزه": {
    slug: "voragh-galvanize",
    title: "ورق گالوانیزه",
    level2: "ورق",
  },
  "ورق-رنگی": { slug: "voragh-rangi", title: "ورق رنگی", level2: "ورق" },
  "ورق-استیل": { slug: "voragh-steel", title: "ورق استیل", level2: "ورق" },
  "میلگرد-ساده": {
    slug: "milgerd-sadeh",
    title: "میلگرد ساده",
    level2: "میلگرد",
  },
  "میلگرد-آجدار": {
    slug: "milgerd-ajdar",
    title: "میلگرد آجدار",
    level2: "میلگرد",
  },
  تیرآهن: { slug: "tir-ahan", title: "تیرآهن", level2: "پروفیل" },
  ناودانی: { slug: "navodani", title: "ناودانی", level2: "پروفیل" },
  نبشی: { slug: "nabshi", title: "نبشی", level2: "پروفیل" },
  قوطی: { slug: "ghuti", title: "قوطی", level2: "پروفیل" },
  "لوله-سیاه": { slug: "luleh-siah", title: "لوله سیاه", level2: "لوله" },
  "لوله-گالوانیزه": {
    slug: "luleh-galvanize",
    title: "لوله گالوانیزه",
    level2: "لوله",
  },
  "لوله-استیل": { slug: "luleh-steel", title: "لوله استیل", level2: "لوله" },
  سپری: { slug: "separi", title: "سپری", level2: "پروفیل" },
  میلگرد: { slug: "milgerd", title: "میلگرد", level2: "میلگرد" },
  ورق: { slug: "voragh", title: "ورق", level2: "ورق" },
  لوله: { slug: "luleh", title: "لوله", level2: "لوله" },
  پروفیل: { slug: "profile", title: "پروفیل", level2: "پروفیل" },
};

// ─────────────────────────────────────────────────────────────────────────────
// نگاشت هدرها — دقیقاً مثل seedProducts
// ─────────────────────────────────────────────
const HEADER_TO_FIELD = {
  "نام محصول": "name",
  نام: "name",
  محصول: "name",
  عنوان: "name",
  کارخانه: "factory",
  سازنده: "factory",
  تولیدکننده: "factory",
  برند: "factory",
  سایز: "size",
  اندازه: "size",
  ضخامت: "thickness",
  عرض: "width",
  طول: "length",
  وزن: "weight",
  استاندارد: "standard",
  گرید: "grade",
  عیار: "alloy",
  آلیاژ: "alloy",
  حالت: "state",
  وضعیت: "state",
  رنگ: "color",
  نوع: "mode",
  محل: "place",
  واحد: "unit",
  قیمت: "price",
  مبلغ: "price",
  نرخ: "price",
  بها: "price",
};

// ─────────────────────────────────────────────────────────────────────────────
// توابع کمکی — دقیقاً مثل seedProducts
// ─────────────────────────────────────────────
function faToEn(str) {
  if (typeof str !== "string") return str;
  const faDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  const arDigits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return str
    .split("")
    .map((c) => {
      const faIdx = faDigits.indexOf(c);
      if (faIdx !== -1) return String(faIdx);
      const arIdx = arDigits.indexOf(c);
      if (arIdx !== -1) return String(arIdx);
      return c;
    })
    .join("");
}

function parsePrice(value) {
  if (value === null || value === undefined) return 0;
  if (typeof value === "number") return value;
  const str = faToEn(String(value)).trim();
  const cleaned = str.replace(/[^\d.]/g, "");
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

function parseWeight(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return String(value);
  const str = faToEn(String(value)).trim();
  const cleaned = str.replace(/[^\d.]/g, "");
  return cleaned || str;
}

function cleanStr(val) {
  if (val === null || val === undefined) return "";
  return faToEn(String(val)).replace(/\s+/g, " ").trim();
}

function getCategoryFromFilename(filename) {
  const base = filename.replace(/\.json$/i, "").toLowerCase();
  if (FILE_CATEGORY_MAP[base]) return FILE_CATEGORY_MAP[base];

  for (const [key, info] of Object.entries(FILE_CATEGORY_MAP)) {
    if (base.includes(key) || key.includes(base)) return info;
  }

  return { slug: base, title: base.replace(/-/g, " "), level2: "سایر" };
}

// ─────────────────────────────────────────────────────────────────────────────
// پردازش ردیف برای استخراج قیمت
// ─────────────────────────────────────────────────────────────────────────────
function extractPriceFromRow(row, headers) {
  const standard = { price: 0 };

  if (Array.isArray(row)) {
    if (!headers || headers.length === 0) return 0;
    headers.forEach((header, i) => {
      const val = row[i] !== undefined ? row[i] : "";
      const mappedField =
        HEADER_TO_FIELD[header] || HEADER_TO_FIELD[header.trim()];
      if (mappedField === "price") standard.price = val;
    });
  } else {
    for (const [key, val] of Object.entries(row)) {
      const headerKey = key.trim();
      if (
        headerKey === "قیمت (تومان)" ||
        headerKey === "قیمت" ||
        headerKey === "مبلغ"
      ) {
        standard.price = val;
        break;
      }
      const mappedField = HEADER_TO_FIELD[headerKey];
      if (mappedField === "price") standard.price = val;
    }
  }

  return parsePrice(standard.price);
}

// ─────────────────────────────────────────────────────────────────────────────
// پردازش فایل برای استخراج قیمت‌ها
// ─────────────────────────────────────────────
function processPriceFile(filePath, filename) {
  let raw;
  try {
    const content = fs.readFileSync(filePath, "utf8");
    raw = JSON.parse(content);
  } catch (err) {
    console.warn(`  ⚠️  خطا در خواندن ${filename}: ${err.message}`);
    return [];
  }

  const catInfo = getCategoryFromFilename(filename);
  const prices = [];

  if (Array.isArray(raw)) {
    if (raw.length > 0 && raw[0] !== null && typeof raw[0] === "object") {
      if (raw[0].headers && Array.isArray(raw[0].rows)) {
        raw.forEach((table) => {
          const headers = table.headers || [];
          const rows = table.rows || [];
          rows.forEach((row, rIdx) => {
            const price = extractPriceFromRow(row, headers);
            if (price > 0) {
              prices.push({
                categorySlug: catInfo.slug,
                rowIndex: rIdx,
                price,
              });
            }
          });
        });
      } else if (raw[0].data && Array.isArray(raw[0].data)) {
        raw.forEach((table) => {
          const tableData = table.data || [];
          if (tableData.length > 1 && Array.isArray(tableData[0])) {
            const headers = tableData[0].map((h) => String(h).trim());
            for (let rIdx = 1; rIdx < tableData.length; rIdx++) {
              const price = extractPriceFromRow(tableData[rIdx], headers);
              if (price > 0) {
                prices.push({
                  categorySlug: catInfo.slug,
                  rowIndex: rIdx - 1,
                  price,
                });
              }
            }
          } else {
            tableData.forEach((row, rIdx) => {
              const price = extractPriceFromRow(row, null);
              if (price > 0) {
                prices.push({
                  categorySlug: catInfo.slug,
                  rowIndex: rIdx,
                  price,
                });
              }
            });
          }
        });
      } else {
        raw.forEach((row, rIdx) => {
          const price = extractPriceFromRow(row, null);
          if (price > 0) {
            prices.push({ categorySlug: catInfo.slug, rowIndex: rIdx, price });
          }
        });
      }
    }
  } else if (typeof raw === "object" && raw !== null) {
    const dataField =
      raw.data ||
      raw.products ||
      raw.items ||
      raw.rows ||
      raw.tables ||
      raw.result;
    if (Array.isArray(dataField)) {
      if (
        dataField.length > 0 &&
        dataField[0] !== null &&
        typeof dataField[0] === "object" &&
        (dataField[0].headers || dataField[0].rows || dataField[0].data)
      ) {
        dataField.forEach((table) => {
          const headers = table.headers || [];
          const rows = table.rows || table.data || [];
          if (Array.isArray(rows)) {
            rows.forEach((row, rIdx) => {
              const price = extractPriceFromRow(
                row,
                headers.length > 0 ? headers : null,
              );
              if (price > 0) {
                prices.push({
                  categorySlug: catInfo.slug,
                  rowIndex: rIdx,
                  price,
                });
              }
            });
          }
        });
      } else {
        dataField.forEach((row, rIdx) => {
          const price = extractPriceFromRow(row, null);
          if (price > 0) {
            prices.push({ categorySlug: catInfo.slug, rowIndex: rIdx, price });
          }
        });
      }
    }
  }

  return prices;
}

// ─────────────────────────────────────────────────────────────────────────────
// آپدیت دسته‌ای
// ─────────────────────────────────────────────────────────────────────────────
async function bulkUpdatePrices(updates) {
  if (updates.length === 0) return { updated: 0, notFound: 0 };

  let updated = 0;
  let notFound = 0;
  const totalBatches = Math.ceil(updates.length / BATCH_SIZE);

  for (let i = 0; i < updates.length; i += BATCH_SIZE) {
    const batch = updates.slice(i, i + BATCH_SIZE);
    const batchNum = Math.floor(i / BATCH_SIZE) + 1;

    try {
      const ops = batch.map((upd) => ({
        updateOne: {
          filter: {
            categorySlug: upd.categorySlug,
            "source.rowIndex": upd.rowIndex,
          },
          update: {
            $set: {
              price: upd.price,
              priceUpdatedAt: new Date(),
              inStock: upd.price > 0,
            },
          },
        },
      }));

      const result = await Product.bulkWrite(ops, { ordered: false });
      updated += result.modifiedCount;
      notFound += batch.length - result.modifiedCount;

      const pct = ((batchNum / totalBatches) * 100).toFixed(1);
      process.stdout.write(
        `\r  📦 بسته ${batchNum}/${totalBatches} (${pct}%) — ${updated} آپدیت، ${notFound} پیدا نشد`,
      );
    } catch (err) {
      console.error(`\n  ❌ خطا در بسته ${batchNum}: ${err.message}`);
    }
  }

  console.log("");
  return { updated, notFound };
}

// ─────────────────────────────────────────────
// اجرای اصلی
// ─────────────────────────────────────────────────────────────────────────────
async function main() {
  console.log("╔═══════════════════════════════════════════════════════════╗");
  console.log("║        🔄 آپدیت قیمت‌ها — نسخه نهایی (بر اساس seed)     ║");
  console.log(
    "╚═══════════════════════════════════════════════════════════╝\n",
  );

  try {
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ اتصال به MongoDB برقرار شد.");
  } catch (err) {
    console.error("❌ خطا در اتصال:", err.message);
    process.exit(1);
  }

  const jsonFiles = fs
    .readdirSync(JSON_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();
  console.log(`📂 ${jsonFiles.length} فایل JSON یافت شد\n`);

  if (jsonFiles.length === 0) {
    console.error("❌ هیچ فایل JSON یافت نشد!");
    await mongoose.disconnect();
    process.exit(1);
  }

  const allUpdates = [];

  for (const filename of jsonFiles) {
    const filePath = path.join(JSON_DIR, filename);
    try {
      const prices = processPriceFile(filePath, filename);
      if (prices.length > 0) {
        allUpdates.push(...prices);
        console.log(`  ✅ ${filename} → ${prices.length} قیمت`);
      } else {
        console.log(`  ⚪ ${filename} → بدون قیمت`);
      }
    } catch (err) {
      console.error(`  ❌ ${filename} → ${err.message}`);
    }
  }

  console.log(`\n📥 آپدیت ${allUpdates.length.toLocaleString()} قیمت...\n`);
  const { updated, notFound } = await bulkUpdatePrices(allUpdates);

  console.log(
    "\n╔═══════════════════════════════════════════════════════════╗",
  );
  console.log("║                    📊 گزارش نهایی                        ║");
  console.log("╠═══════════════════════════════════════════════════════════╣");
  console.log(`║  📦 کل قیمت‌ها:        ${allUpdates.length.toLocaleString()}`);
  console.log(`║  ✅ آپدیت شده:        ${updated.toLocaleString()}`);
  console.log(`║  ⚠️  پیدا نشد:         ${notFound.toLocaleString()}`);
  console.log(
    "╚═══════════════════════════════════════════════════════════╝\n",
  );

  await mongoose.disconnect();
  console.log("🔌 اتصال قطع شد.\n🎉 تمام!\n");
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ خطای غیرمنتظره:", err);
  mongoose.disconnect().finally(() => process.exit(1));
});
