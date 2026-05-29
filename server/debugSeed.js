// server/debugSeed.js - اسکریپت بررسی ساختار فایل‌ها
const fs = require("fs");
const path = require("path");

const JSON_DIR = path.join(__dirname, "scraped-json");
const jsonFiles = fs.readdirSync(JSON_DIR).filter((f) => f.endsWith(".json"));

console.log(`📄 ${jsonFiles.length} فایل JSON پیدا شد\n`);

// بررسی 3 فایل مختلف
const samplesToCheck = [
  jsonFiles[0],
  jsonFiles[Math.floor(jsonFiles.length / 2)],
  jsonFiles[jsonFiles.length - 1],
];

for (const file of samplesToCheck) {
  console.log("═".repeat(80));
  console.log(`📁 فایل: ${file}`);
  console.log("═".repeat(80));

  const rawData = JSON.parse(
    fs.readFileSync(path.join(JSON_DIR, file), "utf8"),
  );

  console.log(`🔑 کلیدهای سطح بالا: ${Object.keys(rawData).join(", ")}`);
  console.log(`📊 تعداد جداول: ${rawData.tables?.length || 0}`);
  console.log(`📊 totalRows: ${rawData.totalRows || 0}`);

  if (rawData.tables && rawData.tables.length > 0) {
    for (let t = 0; t < rawData.tables.length; t++) {
      const table = rawData.tables[t];
      console.log(`\n  📋 جدول ${t + 1}:`);
      console.log(`     نام: ${table.name}`);
      console.log(`     هدرها: ${JSON.stringify(table.headers, null, 0)}`);
      console.log(`     تعداد ردیف: ${table.rowCount}`);

      if (table.rows && table.rows.length > 0) {
        console.log(`\n     🔍 نمونه ردیف اول:`);
        const firstRow = table.rows[0];
        for (const [key, value] of Object.entries(firstRow)) {
          console.log(`        "${key}" => "${value}"`);
        }
      }
    }
  }
  console.log("\n");
}

// آمار کلی
let totalRows = 0;
let allHeaders = new Set();
let fileCategories = {};

for (const file of jsonFiles) {
  const rawData = JSON.parse(
    fs.readFileSync(path.join(JSON_DIR, file), "utf8"),
  );
  const urlParts = file.split("_");
  const mainCat = urlParts[0];
  fileCategories[mainCat] = (fileCategories[mainCat] || 0) + 1;

  if (rawData.tables) {
    for (const table of rawData.tables) {
      if (table.headers) {
        table.headers.forEach((h) => allHeaders.add(h));
      }
      if (table.rows) {
        totalRows += table.rows.length;
      }
    }
  }
}

console.log("═".repeat(80));
console.log("📊 آمار کلی:");
console.log("═".repeat(80));
console.log(`📄 فایل‌ها: ${jsonFiles.length}`);
console.log(`📊 مجموع ردیف‌ها: ${totalRows}`);
console.log(`\n📁 دسته‌بندی فایل‌ها (از نام فایل):`);
for (const [cat, count] of Object.entries(fileCategories).sort(
  (a, b) => b[1] - a[1],
)) {
  console.log(`   ${cat}: ${count} فایل`);
}
console.log(`\n📋 تمام هدرهای موجود (${allHeaders.size} هدر یکتا):`);
for (const h of allHeaders) {
  console.log(`   "${h}"`);
}
