const fs = require("fs");
const path = require("path");

const JSON_DIR = path.join(__dirname, "scraped-json");
const OUTPUT_FILE = path.join(__dirname, "CATEGORY_COLUMNS.js");

const categoryColumns = {};

// خوندن تمام فایل‌های JSON
const files = fs.readdirSync(JSON_DIR).filter((f) => f.endsWith(".json"));

console.log(`📂 در حال اسکن ${files.length} فایل JSON...`);

files.forEach((file) => {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(JSON_DIR, file), "utf8"));

    if (Array.isArray(data)) {
      data.forEach((product) => {
        const category = product.category || "unknown";

        if (!categoryColumns[category]) {
          categoryColumns[category] = new Set();
        }

        if (product.extra_info && typeof product.extra_info === "object") {
          Object.keys(product.extra_info).forEach((key) => {
            categoryColumns[category].add(key);
          });
        }
      });
    }
  } catch (err) {
    console.error(`❌ خطا در خواندن ${file}:`, err.message);
  }
});

// تبدیل Set به Array
const result = {};
Object.keys(categoryColumns).forEach((cat) => {
  result[cat] = [...categoryColumns[cat]];
});

// نوشتن فایل خروجی
const output = `module.exports = ${JSON.stringify(result, null, 2)};\n`;
fs.writeFileSync(OUTPUT_FILE, output);

console.log("\n✅ ستون‌ها استخراج شدند:", OUTPUT_FILE);
console.log("\n📊 دسته‌بندی‌ها:");
Object.entries(result).forEach(([cat, cols]) => {
  console.log(`  - ${cat}: ${cols.length} ستون`);
});
