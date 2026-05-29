// server/extract-unique-values.mjs
import { readFileSync, writeFileSync } from "fs";

const flatFile = process.argv[2];
if (!flatFile) {
  console.error(
    "❌ مسیر فایل را بده:\nnode extract-unique-values.mjs scraped-data/flat-prices-....json",
  );
  process.exit(1);
}

const rows = JSON.parse(readFileSync(flatFile, "utf8"));
console.log(`✅ ${rows.length} ردیف خوانده شد\n`);

// ── کلیدهایی که ستون محصول نیستند ───────────────────────
const META_KEYS = new Set([
  "slug",
  "category",
  "url",
  "factory",
  "scrapedAt",
  "_factory",
  "_category",
  "_slug",
  "قیمت_خام",
  "قیمت_عددی",
  "تماس_بگیرید",
  "آخرین_بروزرسانی",
  "به روز رسانی",
  "ردیف",
  "نمودار",
  "نوسان",
]);

// ── ستون‌هایی که مقدارشان عددی محض است — مقدار جمع نکن ─
const NUMERIC_PATTERN = /^[\d.,،\s\/\-mtكگkg]+$/i;

// ── استخراج ──────────────────────────────────────────────
const categories = new Set();
const slugs = new Set();
const factoryNames = new Set();
const columns = new Set();
const columnValues = {}; // key: نام ستون → Set مقادیر

for (const row of rows) {
  if (row.category) categories.add(row.category.trim());
  if (row.slug) slugs.add(row.slug.trim());
  if (row.factory) factoryNames.add(row.factory.trim());

  for (const [key, rawVal] of Object.entries(row)) {
    if (META_KEYS.has(key)) continue;

    const val = (rawVal ?? "").toString().trim();
    columns.add(key);

    if (!val || val === "-") continue;

    // فقط مقادیر متنی (نه خالص عددی) را جمع کن
    if (!NUMERIC_PATTERN.test(val)) {
      if (!columnValues[key]) columnValues[key] = new Set();
      columnValues[key].add(val);
    }
  }
}

// ── تبدیل Set به Array مرتب‌شده ──────────────────────────
const result = {
  summary: {
    totalRows: rows.length,
    totalCategories: categories.size,
    totalSlugs: slugs.size,
    totalColumns: columns.size,
    totalFactories: factoryNames.size,
  },
  categories: [...categories].sort(),
  slugs: [...slugs].sort(),
  columns: [...columns].sort(),
  factoryNames: [...factoryNames].sort(),
  columnValues: Object.fromEntries(
    [...Object.entries(columnValues)]
      .map(([k, v]) => [k, [...v].sort()])
      .filter(([, v]) => v.length > 0)
      .sort(([a], [b]) => a.localeCompare(b, "fa")),
  ),
};

// ── چاپ ──────────────────────────────────────────────────
const line = "═".repeat(62);

console.log(line);
console.log("📁 دسته‌بندی‌ها:", result.categories.length);
result.categories.forEach((c) => console.log(`   - ${c}`));

console.log("\n📋 همه ستون‌ها:", result.columns.length);
result.columns.forEach((c) => console.log(`   - ${c}`));

console.log("\n🏭 کارخانه‌ها:", result.factoryNames.length);
result.factoryNames.forEach((f) => console.log(`   - ${f}`));

console.log("\n📊 مقادیر متنی هر ستون:");
for (const [col, vals] of Object.entries(result.columnValues)) {
  console.log(`\n  [${col}] — ${vals.length} مقدار:`);
  vals.forEach((v) => console.log(`    • ${v}`));
}

console.log("\n" + line);
console.log("📈 خلاصه کلی:");
for (const [k, v] of Object.entries(result.summary)) {
  console.log(`   ${k}: ${v}`);
}
console.log(line);

// ── ذخیره ────────────────────────────────────────────────
writeFileSync("unique-values.json", JSON.stringify(result, null, 2), "utf8");
console.log("\n💾 فایل unique-values.json ذخیره شد\n");
