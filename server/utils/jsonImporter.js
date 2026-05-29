// مسیر فایل: server/utils/jsonImporter.js
// ─────────────────────────────────────────────────────────────────────────────
// JSON Importer: خواندن فایل‌های JSON اسکریپ‌شده و upsert به MongoDB
//
// ساختار JSON ورودی (تولید شده توسط اسکریپت مرورگر):
// {
//   "url": "https://ahanmelal.com/...",
//   "scrapedAt": "2026-03-14T...",
//   "totalTables": N,
//   "totalRows": M,
//   "tables": [
//     {
//       "index": 1,
//       "name": "نام جدول (معمولاً نام کارخانه یا نوع محصول)",
//       "headerCount": 10,
//       "headers": ["ردیف", "سایز", "وزن", ...],
//       "rowCount": 25,
//       "rows": [
//         { "ردیف": "1", "سایز": "14", "وزن": "155", "قیمت (تومان)": "45,000", ... },
//         ...
//       ]
//     }
//   ]
// }
// ─────────────────────────────────────────────────────────────────────────────
import fs from "fs";
import path from "path";
import Product from "../models/Product.js";
import Category from "../models/Category.js";

// ─── مپ هدرهای فارسی به فیلدهای مدل ───
// هر هدری که توی جداول سایت ahanmelal.com ممکنه بیاد اینجا مپ شده
const HEADER_MAP = {
  // ─── شماره ردیف (نادیده گرفته میشه) ───
  ردیف: "_skip",

  // ─── نام / نوع محصول ───
  "نوع تیرآهن": "name",
  "نوع میلگرد": "name",
  "نوع ورق": "name",
  "نوع پروفیل": "name",
  "نوع لوله": "name",
  "نوع نبشی": "name",
  "نوع ناودانی": "name",
  "نوع سپری": "name",
  "نوع محصول": "name",
  "نوع قوطی": "name",
  "نوع مفتول": "name",
  "نوع سیم": "name",
  "نوع توری": "name",
  "نوع شمش": "name",
  نام: "name",
  محصول: "name",
  شرح: "name",
  "شرح محصول": "name",
  "نام محصول": "name",

  // ─── کارخانه / تولیدکننده ───
  کارخانه: "factory",
  تولیدکننده: "factory",
  برند: "factory",
  "تولید کننده": "factory",
  "نام کارخانه": "factory",

  // ─── سایز ───
  سایز: "size",
  "سایز (mm)": "size",
  "سایز(mm)": "size",
  "سایز (میلیمتر)": "size",
  "قطر (mm)": "size",
  قطر: "size",

  // ─── ابعاد ───
  ابعاد: "dimensions",
  "ابعاد (mm)": "dimensions",
  "ابعاد(mm)": "dimensions",

  // ─── طول ───
  "طول (m)": "length",
  طول: "length",
  "طول (متر)": "length",
  "طول شاخه": "length",
  "طول شاخه (m)": "length",

  // ─── وزن ───
  وزن: "_weight",
  "وزن (kg)": "_weight",
  "وزن(kg)": "_weight",
  "وزن شاخه": "_weight",
  "وزن شاخه (kg)": "_weight",
  "وزن تقریبی": "_weight",
  "وزن (کیلوگرم)": "_weight",

  // ─── واحد ───
  واحد: "unit",

  // ─── بارگیری ───
  بارگیری: "loading_place",
  "محل بارگیری": "loading_place",
  انبار: "loading_place",
  "محل تحویل": "loading_place",

  // ─── استاندارد ───
  استاندارد: "standard",

  // ─── آنالیز ───
  آنالیز: "analyze",

  // ─── حالت ───
  حالت: "state",

  // ─── ضخامت ───
  ضخامت: "thickness",
  "ضخامت (mm)": "thickness",
  "ضخامت(mm)": "thickness",

  // ─── عرض ───
  عرض: "width",
  "عرض (mm)": "width",
  "عرض(mm)": "width",
  "عرض (m)": "width",
  "عرض(m)": "width",

  // ─── رنگ ───
  رنگ: "color",

  // ─── مود / حالت ───
  مود: "mode",

  // ─── گرید ───
  گرید: "grade",

  // ─── نوع ───
  نوع: "type",

  // ─── نمودار (نادیده گرفته میشه) ───
  نمودار: "_skip",

  // ─── به‌روزرسانی ───
  "به روز رسانی": "scraped_update_text",
  به‌روزرسانی: "scraped_update_text",
  "آخرین بروزرسانی": "scraped_update_text",
  بروزرسانی: "scraped_update_text",
  "تاریخ بروزرسانی": "scraped_update_text",

  // ─── نوسان ───
  نوسان: "_fluctuation",

  // ─── قیمت ───
  "قیمت (تومان)": "_price",
  "قیمت(تومان)": "_price",
  قیمت: "_price",
  "قیمت (ریال)": "_price_rial",
  "قیمت(ریال)": "_price_rial",
};

// ─── تبدیل نوسان فارسی به enum ───
function parseTrend(val) {
  if (!val || val === "" || val === "-" || val === "─") return "unchanged";
  const s = String(val).trim();

  if (
    s.includes("افزایش") ||
    s.includes("▲") ||
    s.includes("↑") ||
    s.includes("بالا")
  )
    return "up";
  if (
    s.includes("کاهش") ||
    s.includes("▼") ||
    s.includes("↓") ||
    s.includes("پایین")
  )
    return "down";
  if (s.includes("ثابت") || s.includes("بدون تغییر")) return "unchanged";

  // اگه عدد باشه
  const num = parseFloat(s.replace(/[^0-9.\-]/g, ""));
  if (!isNaN(num)) {
    if (num > 0) return "up";
    if (num < 0) return "down";
    return "unchanged";
  }

  return "unchanged";
}

// ─── تبدیل قیمت به عدد ───
function parsePrice(val) {
  if (!val || val === "" || val === "-" || val === "─" || val === "—") {
    return { price: null, isContact: true };
  }

  const s = String(val).trim();

  if (s.includes("تماس") || s.includes("توافقی") || s.includes("نامشخص")) {
    return { price: null, isContact: true };
  }

  // حذف همه چیز غیر از عدد و نقطه
  const cleaned = s.replace(/[^\d.]/g, "");
  const num = parseFloat(cleaned);

  if (isNaN(num) || num <= 0) {
    return { price: null, isContact: true };
  }

  return { price: num, isContact: false };
}

// ─── تبدیل وزن به عدد ───
function parseWeight(val) {
  if (!val || val === "" || val === "-") return null;
  const cleaned = String(val).replace(/[^\d.]/g, "");
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

// ─── استخراج اطلاعات از نام فایل ───
// الگو: {pagePath}_{date}_{time}.json
// مثال: beam_honeycomb-beam-price_2026-03-14_00-25.json
// مثال: rebar_ribbed-rebar-price_2026-03-14_00-25.json
function parseFileName(fileName) {
  const baseName = fileName.replace(".json", "");
  const parts = baseName.split("_");

  // آخرین دو بخش: date و time
  if (parts.length >= 4) {
    const time = parts.pop();
    const date = parts.pop();
    const mainCategory = parts.shift();
    const subSlug = parts.join("_");

    return {
      mainCategory,
      subSlug,
      date,
      time,
      // slug بدون -price برای مچ کردن با category
      categorySlug: subSlug.replace(/-price$/, ""),
    };
  }

  if (parts.length === 3) {
    const time = parts.pop();
    const date = parts.pop();
    const slug = parts[0];
    return {
      mainCategory: slug,
      subSlug: slug,
      date,
      time,
      categorySlug: slug.replace(/-price$/, ""),
    };
  }

  return {
    mainCategory: baseName,
    subSlug: baseName,
    date: "",
    time: "",
    categorySlug: baseName.replace(/-price$/, ""),
  };
}

// ─── پیدا کردن یا ساختن category ───
async function findOrCreateCategory(fileInfo, sourceUrl) {
  const { mainCategory, subSlug, categorySlug } = fileInfo;

  // 1. سرچ با json_slugs
  let category = await Category.findOne({
    json_slugs: { $in: [subSlug, categorySlug, `${mainCategory}_${subSlug}`] },
  });
  if (category) return category;

  // 2. سرچ با slug
  category = await Category.findOne({ slug: categorySlug });
  if (category) {
    // json_slugs رو آپدیت کن برای دفعات بعد
    if (!category.json_slugs.includes(subSlug)) {
      category.json_slugs.push(subSlug);
      await category.save();
    }
    return category;
  }

  // 3. سرچ با slug شامل mainCategory
  category = await Category.findOne({
    slug: { $regex: new RegExp(`^${categorySlug}$`, "i") },
  });
  if (category) return category;

  // 4. اگه parent category وجود داره، پیداش کن
  let parentCat = await Category.findOne({ slug: mainCategory });
  if (!parentCat) {
    // parent هم بساز
    parentCat = await Category.create({
      name: mainCategory,
      slug: mainCategory,
      json_slugs: [mainCategory],
    });
    console.log(`    📁 دسته‌بندی والد ساخته شد: ${parentCat.name}`);
  }

  // 5. زیردسته بساز
  const readableName = categorySlug.replace(/-/g, " ");
  category = await Category.create({
    name: readableName,
    slug: categorySlug,
    parent_category: parentCat._id,
    json_slugs: [subSlug, categorySlug],
  });
  console.log(
    `    📁 زیردسته ساخته شد: ${category.name} (زیرمجموعه ${parentCat.name})`,
  );

  return category;
}

// ─── تولید unique_key ───
function generateUniqueKey(categoryId, data) {
  const parts = [
    categoryId?.toString() || "",
    data.factory || "",
    data.size || "",
    data.name || "",
    data.weight != null ? String(data.weight) : "",
    data.loading_place || "",
    data.thickness || "",
    data.width || "",
    data.dimensions || "",
    data.analyze || "",
    data.state || "",
    data.color || "",
    data.mode || "",
    data.length || "",
  ]
    .map((p) => String(p).trim().toLowerCase())
    .join("|");
  return parts;
}

// ─── پردازش یک ردیف از جدول ───
function parseRow(row, headers, tableName) {
  const data = {};
  let priceRaw = null;
  let priceRialRaw = null;
  let fluctuationRaw = null;

  for (const header of headers) {
    const rawValue = row[header];
    const value =
      rawValue !== undefined && rawValue !== null
        ? String(rawValue).trim()
        : "";
    if (!value) continue;

    const cleanedHeader = header.trim();
    const field = HEADER_MAP[cleanedHeader];

    if (!field || field === "_skip") continue;

    if (field === "_price") {
      priceRaw = value;
    } else if (field === "_price_rial") {
      priceRialRaw = value;
    } else if (field === "_fluctuation") {
      fluctuationRaw = value;
    } else if (field === "_weight") {
      data.weight = parseWeight(value);
    } else {
      // اگه قبلاً مقدار داره و خالی نیست، overwrite نکن
      if (!data[field] || data[field] === "") {
        data[field] = value;
      }
    }
  }

  // اگه name نداره، از tableName استفاده کن
  if (!data.name || data.name === "" || data.name === "-") {
    // بعضی جداول name ندارن و اسم جدول خودش نام محصوله
    if (tableName && tableName !== "" && tableName !== "-") {
      data.name = tableName;
    } else {
      return null; // skip
    }
  }

  // اگه factory نداره، از tableName استفاده کن
  // (در خیلی از جداول ahanmelal، نام جدول = نام کارخانه)
  if (!data.factory || data.factory === "") {
    if (tableName && tableName !== "" && tableName !== "-") {
      data.factory = tableName;
    }
  }

  // پردازش قیمت
  let priceResult;
  if (priceRaw !== null) {
    priceResult = parsePrice(priceRaw);
  } else if (priceRialRaw !== null) {
    priceResult = parsePrice(priceRialRaw);
    if (priceResult.price) {
      priceResult.price = Math.round(priceResult.price / 10);
    }
  } else {
    priceResult = { price: null, isContact: true };
  }

  data.scraped_price = priceResult.price;
  data.is_contact_price = priceResult.isContact;
  data.trend = parseTrend(fluctuationRaw);

  return data;
}

// ─── پردازش یک فایل JSON ───
async function processJsonFile(filePath, fileName) {
  const stats = {
    fileName,
    totalRows: 0,
    created: 0,
    updated: 0,
    skipped: 0,
    errors: [],
  };

  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const jsonData = JSON.parse(raw);

    const fileInfo = parseFileName(fileName);
    const sourceUrl = jsonData.url || "";
    const tables = jsonData.tables || [];

    if (!tables.length) {
      stats.errors.push("فایل بدون جدول");
      return stats;
    }

    // پیدا کردن یا ساختن category
    const category = await findOrCreateCategory(fileInfo, sourceUrl);

    // پردازش هر جدول
    for (const table of tables) {
      const headers = table.headers || [];
      const rows = table.rows || [];
      const tableName = (table.name || "").trim();

      if (!headers.length || !rows.length) continue;

      stats.totalRows += rows.length;

      for (let i = 0; i < rows.length; i++) {
        try {
          const row = rows[i];
          const parsed = parseRow(row, headers, tableName);

          if (!parsed) {
            stats.skipped++;
            continue;
          }

          const uniqueKey = generateUniqueKey(category._id, parsed);

          // Upsert
          const existing = await Product.findOne({ unique_key: uniqueKey });

          if (existing) {
            // فقط فیلدهای اسکریپ رو آپدیت کن
            // manual override رو دست نزن
            existing.scraped_price = parsed.scraped_price;
            existing.is_contact_price = parsed.is_contact_price;
            existing.trend = parsed.trend;
            existing.last_scraped_at = new Date();
            existing.scraped_update_text = parsed.scraped_update_text || "";
            existing.source_url = sourceUrl;
            existing.source_json_file = fileName;
            // فیلدهای فنی هم آپدیت بشن
            if (parsed.weight != null) existing.weight = parsed.weight;
            if (parsed.unit) existing.unit = parsed.unit;
            if (parsed.loading_place)
              existing.loading_place = parsed.loading_place;
            if (parsed.state) existing.state = parsed.state;
            if (parsed.analyze) existing.analyze = parsed.analyze;
            if (parsed.length) existing.length = parsed.length;
            if (parsed.standard) existing.standard = parsed.standard;
            await existing.save();
            stats.updated++;
          } else {
            // محصول جدید
            await Product.create({
              name: parsed.name,
              category: category._id,
              factory: parsed.factory || "",
              size: parsed.size || "",
              dimensions: parsed.dimensions || "",
              weight: parsed.weight || null,
              unit: parsed.unit || "کیلوگرم",
              length: parsed.length || "",
              standard: parsed.standard || "",
              state: parsed.state || "",
              loading_place: parsed.loading_place || "",
              analyze: parsed.analyze || "",
              thickness: parsed.thickness || "",
              width: parsed.width || "",
              mode: parsed.mode || "",
              grade: parsed.grade || "",
              type: parsed.type || "",
              color: parsed.color || "",
              scraped_price: parsed.scraped_price,
              is_contact_price: parsed.is_contact_price,
              trend: parsed.trend,
              last_scraped_at: new Date(),
              scraped_update_text: parsed.scraped_update_text || "",
              source_url: sourceUrl,
              source_json_file: fileName,
              unique_key: uniqueKey,
              status: "published",
            });
            stats.created++;
          }
        } catch (rowError) {
          stats.errors.push(
            `جدول "${table.name}" ردیف ${i + 1}: ${rowError.message}`,
          );
          stats.skipped++;
        }
      }
    }
  } catch (fileError) {
    stats.errors.push(`خطای فایل: ${fileError.message}`);
  }

  return stats;
}

// ─── تابع اصلی: پردازش تمام فایل‌های JSON ───
// ─── تابع اصلی: پردازش تمام فایل‌های JSON ───
async function importAllJsonFiles(jsonDir) {
  const startTime = Date.now();

  console.log("═══════════════════════════════════════════════════════════");
  console.log("🚀 شروع Import فایل‌های JSON");
  console.log("📁 مسیر:", jsonDir);
  console.log("═══════════════════════════════════════════════════════════");

  const summary = {
    totalFiles: 0,
    processedFiles: 0,
    totalRows: 0,
    created: 0,
    updated: 0,
    skipped: 0,
    errors: [],
  };

  try {
    if (!fs.existsSync(jsonDir)) {
      throw new Error("پوشه JSON وجود ندارد: " + jsonDir);
    }

    const files = fs
      .readdirSync(jsonDir)
      .filter((f) => f.toLowerCase().endsWith(".json"));

    summary.totalFiles = files.length;

    if (files.length === 0) {
      console.log("⚠️ هیچ فایل JSON پیدا نشد.");
      return summary;
    }

    console.log(`📦 تعداد فایل‌ها: ${files.length}`);
    console.log("───────────────────────────────────────────────────────────");

    for (const fileName of files) {
      const filePath = path.join(jsonDir, fileName);

      console.log(`\n📄 پردازش فایل: ${fileName}`);

      const stats = await processJsonFile(filePath, fileName);

      summary.processedFiles++;
      summary.totalRows += stats.totalRows;
      summary.created += stats.created;
      summary.updated += stats.updated;
      summary.skipped += stats.skipped;

      if (stats.errors.length) {
        summary.errors.push({
          file: fileName,
          errors: stats.errors,
        });
      }

      console.log(
        `   ✅ ردیف‌ها: ${stats.totalRows} | جدید: ${stats.created} | آپدیت: ${stats.updated} | رد شده: ${stats.skipped}`,
      );

      if (stats.errors.length) {
        console.log(`   ⚠️ خطاها: ${stats.errors.length}`);
      }
    }
  } catch (err) {
    console.error("❌ خطای Import:", err.message);
    summary.errors.push(err.message);
  }

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("📊 گزارش نهایی Import");
  console.log("───────────────────────────────────────────────────────────");
  console.log(`📁 کل فایل‌ها: ${summary.totalFiles}`);
  console.log(`✅ پردازش شده: ${summary.processedFiles}`);
  console.log(`📦 کل ردیف‌ها: ${summary.totalRows}`);
  console.log(`🆕 ایجاد شده: ${summary.created}`);
  console.log(`🔄 آپدیت شده: ${summary.updated}`);
  console.log(`⏭ رد شده: ${summary.skipped}`);
  console.log(`⚠️ خطاها: ${summary.errors.length}`);
  console.log(`⏱ زمان اجرا: ${duration} ثانیه`);
  console.log("═══════════════════════════════════════════════════════════\n");

  return summary;
}

// ─── Export ───
export { importAllJsonFiles, processJsonFile };
