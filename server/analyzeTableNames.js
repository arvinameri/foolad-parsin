// server/analyzeTableNames.js
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

async function analyze() {
  await mongoose.connect(process.env.MONGO_URI);
  const col = mongoose.connection.db.collection("products");

  // ═══════════════════════════════════════════════
  // 1. تمام tableName های یکتا و تعداد محصولاتشان
  // ═══════════════════════════════════════════════
  const tableNames = await col
    .aggregate([
      {
        $group: {
          _id: "$source.tableName",
          count: { $sum: 1 },
          hasFactory: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ["$factory", ""] },
                    { $ne: ["$factory", null] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          noFactory: {
            $sum: {
              $cond: [
                {
                  $or: [{ $eq: ["$factory", ""] }, { $eq: ["$factory", null] }],
                },
                1,
                0,
              ],
            },
          },
          sampleFactory: { $first: "$factory" },
          sampleName: { $first: "$name" },
        },
      },
      { $sort: { noFactory: -1 } },
    ])
    .toArray();

  console.log("═══════════════════════════════════════════════");
  console.log(`📊 Total unique tableName values: ${tableNames.length}`);
  console.log("═══════════════════════════════════════════════\n");

  // جدول‌هایی که factory ندارند
  const noFactoryTables = tableNames.filter((t) => t.noFactory > 0);
  console.log(
    `\n🔴 Tables with products WITHOUT factory: ${noFactoryTables.length}`,
  );
  console.log("───────────────────────────────────────────────");
  noFactoryTables.forEach((t) => {
    console.log(`  [${t.noFactory} products] tableName: "${t._id}"`);
    console.log(`     sample: "${t.sampleName}"`);
  });

  // جدول‌هایی که factory دارند
  const withFactoryTables = tableNames.filter((t) => t.hasFactory > 0);
  console.log(
    `\n🟢 Tables with products WITH factory: ${withFactoryTables.length}`,
  );
  console.log("───────────────────────────────────────────────");
  withFactoryTables.forEach((t) => {
    console.log(
      `  [${t.hasFactory} products] tableName: "${t._id}" → factory: "${t.sampleFactory}"`,
    );
  });

  // ═══════════════════════════════════════════════
  // 2. بررسی الگوی نامگذاری: آیا نام کارخانه در tableName هست؟
  // ═══════════════════════════════════════════════
  console.log("\n═══════════════════════════════════════════════");
  console.log("🔍 Pattern analysis: tableName vs factory");
  console.log("═══════════════════════════════════════════════\n");

  // لیست کارخانه‌های شناخته شده (از محصولاتی که factory دارند)
  const knownFactories = await col.distinct("factory", {
    factory: { $nin: [null, ""] },
  });
  console.log(`📋 Known factories (${knownFactories.length}):`);
  knownFactories.sort().forEach((f) => console.log(`  • ${f}`));

  // بررسی: آیا tableName بدون factory، نام کارخانه‌ای در خودش دارد؟
  console.log(
    "\n🔎 Checking if no-factory tableNames contain known factory names...",
  );
  console.log("───────────────────────────────────────────────");

  let matchFound = 0;
  noFactoryTables.forEach((t) => {
    const tn = t._id || "";
    const matchedFactories = knownFactories.filter((f) => tn.includes(f));
    if (matchedFactories.length > 0) {
      matchFound++;
      console.log(`  ✅ "${tn}" → matches: [${matchedFactories.join(", ")}]`);
    }
  });
  console.log(
    `\n  Found ${matchFound} matches out of ${noFactoryTables.length} no-factory tables.`,
  );

  // ═══════════════════════════════════════════════
  // 3. استخراج کلمات بعد از حذف "قیمت" و نوع محصول
  // ═══════════════════════════════════════════════
  console.log("\n═══════════════════════════════════════════════");
  console.log("🧪 Extracting potential factory names from tableNames");
  console.log("═══════════════════════════════════════════════\n");

  const productTypes = [
    "تیرآهن",
    "میلگرد",
    "نبشی",
    "ناودانی",
    "ورق",
    "لوله",
    "پروفیل",
    "مفتول",
    "سیم",
    "تسمه",
    "چهارپهلو",
    "شش پهلو",
    "رابیتس",
    "قوطی",
    "سپری",
    "توری",
    "صفحه",
    "بولت",
    "مهره",
    "واشر",
    "رابیتز",
    "خاموت",
    "اسکوپ",
    "قیمت",
    "هاش",
    "سبک",
    "سنگین",
    "IPE",
    "فولاد",
    "فولادی",
    "آهن",
  ];

  noFactoryTables.forEach((t) => {
    let name = (t._id || "").trim();
    // حذف "قیمت" از ابتدا
    name = name.replace(/^قیمت\s+/, "");
    // حذف نوع محصول
    productTypes.forEach((pt) => {
      name = name.replace(new RegExp(pt, "g"), "").trim();
    });
    name = name.replace(/\s+/g, " ").trim();
    if (name.length > 1) {
      console.log(
        `  tableName: "${t._id}" → remaining: "${name}" [${t.noFactory} products]`,
      );
    }
  });

  await mongoose.disconnect();
}

analyze().catch(console.error);
