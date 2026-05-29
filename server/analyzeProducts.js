// server/analyzeProducts.js
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

async function analyze() {
  await mongoose.connect(process.env.MONGO_URI);
  const col = mongoose.connection.db.collection("products");

  // ═══════════════════════════════════════════════
  // 1. چه categorySlug هایی factory خالی دارن؟
  // ═══════════════════════════════════════════════
  const noFactoryByCategory = await col
    .aggregate([
      {
        $match: {
          $or: [
            { factory: "" },
            { factory: null },
            { factory: { $exists: false } },
          ],
        },
      },
      {
        $group: {
          _id: "$categorySlug",
          count: { $sum: 1 },
          sampleName: { $first: "$name" },
          categoryTitle: { $first: "$categoryTitle" },
        },
      },
      { $sort: { count: -1 } },
    ])
    .toArray();

  console.log("═══════════════════════════════════════════════");
  console.log("📊 Products WITHOUT factory - grouped by categorySlug:");
  console.log("═══════════════════════════════════════════════");
  noFactoryByCategory.forEach((c) => {
    console.log(
      `  ${c.categoryTitle} (${c._id}): ${c.count} products | sample: "${c.sampleName}"`,
    );
  });

  // ═══════════════════════════════════════════════
  // 2. محصولاتی که factory دارن - نام کارخانه‌ها
  // ═══════════════════════════════════════════════
  const factoryNames = await col
    .aggregate([
      { $match: { factory: { $nin: [null, ""] } } },
      {
        $group: {
          _id: "$factory",
          count: { $sum: 1 },
          categorySlug: { $first: "$categorySlug" },
        },
      },
      { $sort: { count: -1 } },
    ])
    .toArray();

  console.log("\n═══════════════════════════════════════════════");
  console.log("📊 Existing factory names:");
  console.log("═══════════════════════════════════════════════");
  factoryNames.forEach((f) => {
    console.log(`  "${f._id}" → ${f.count} products (${f.categorySlug})`);
  });

  // ═══════════════════════════════════════════════
  // 3. آیا محصولات بدون factory، نام تکراری دارن؟
  // ═══════════════════════════════════════════════
  const duplicateNames = await col
    .aggregate([
      { $match: { $or: [{ factory: "" }, { factory: null }] } },
      { $group: { _id: "$name", count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
    ])
    .toArray();

  console.log("\n═══════════════════════════════════════════════");
  console.log("📊 Duplicate product names (without factory):");
  console.log("═══════════════════════════════════════════════");
  duplicateNames.forEach((d) => {
    console.log(`  "${d._id}" → ${d.count} times`);
  });

  // ═══════════════════════════════════════════════
  // 4. بررسی source - آیا source اطلاعاتی داره؟
  // ═══════════════════════════════════════════════
  const sources = await col
    .aggregate([
      { $match: { $or: [{ factory: "" }, { factory: null }] } },
      { $group: { _id: "$source", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ])
    .toArray();

  console.log("\n═══════════════════════════════════════════════");
  console.log("📊 Sources of products without factory:");
  console.log("═══════════════════════════════════════════════");
  sources.forEach((s) => {
    console.log(`  "${s._id}" → ${s.count} products`);
  });

  // ═══════════════════════════════════════════════
  // 5. نمونه‌هایی با نام تکراری
  // ═══════════════════════════════════════════════
  if (duplicateNames.length > 0) {
    const sampleDupName = duplicateNames[0]._id;
    const dups = await col.find({ name: sampleDupName }).limit(5).toArray();
    console.log(`\n═══════════════════════════════════════════════`);
    console.log(`📊 Sample duplicates for "${sampleDupName}":`);
    console.log(`═══════════════════════════════════════════════`);
    dups.forEach((d) => {
      console.log(
        `  factory: "${d.factory}" | source: "${d.source}" | price: ${d.price} | place: "${d.place}"`,
      );
    });
  }

  await mongoose.disconnect();
}

analyze().catch(console.error);
