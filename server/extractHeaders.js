const fs = require("fs");
const path = require("path");

const JSON_DIR = path.join(__dirname, "scraped-json");
const OUTPUT_FILE = path.join(__dirname, "ALL_HEADERS.js");

const allHeaders = new Set();

// خوندن تمام فایل‌های JSON
const files = fs.readdirSync(JSON_DIR).filter((f) => f.endsWith(".json"));

console.log(`📂 در حال اسکن ${files.length} فایل JSON...`);

files.forEach((file) => {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(JSON_DIR, file), "utf8"));

    if (data.tables && Array.isArray(data.tables)) {
      data.tables.forEach((table) => {
        if (table.headers && Array.isArray(table.headers)) {
          table.headers.forEach((header) => {
            if (header && header !== "ردیف") {
              // ردیف رو حذف می‌کنیم
              allHeaders.add(header);
            }
          });
        }
      });
    }
  } catch (err) {
    console.error(`❌ خطا در خواندن ${file}:`, err.message);
  }
});

// تبدیل Set به Array و مرتب‌سازی
const result = [...allHeaders].sort();

// نوشتن فایل خروجی
const output = `module.exports = ${JSON.stringify(result, null, 2)};\n`;
fs.writeFileSync(OUTPUT_FILE, output);

console.log(
  `\n✅ ${result.length} ستون یونیک پیدا شد و در ${OUTPUT_FILE} ذخیره شد\n`,
);
console.log("📋 لیست ستون‌ها:");
result.forEach((h) => console.log(`  - ${h}`));
