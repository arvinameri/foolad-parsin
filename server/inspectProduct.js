// server/inspectProduct.js
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

async function inspect() {
  await mongoose.connect(process.env.MONGO_URI);
  const col = mongoose.connection.db.collection("products");

  // ═══════════════════════════════════════════════
  // 1. یه محصول بدون factory - ساختار کامل
  // ═══════════════════════════════════════════════
  const noFactory = await col.findOne({
    $or: [{ factory: "" }, { factory: null }],
  });
  console.log("═══════════════════════════════════════════════");
  console.log("📦 Product WITHOUT factory (full structure):");
  console.log("═══════════════════════════════════════════════");
  console.log(JSON.stringify(noFactory, null, 2));

  // ═══════════════════════════════════════════════
  // 2. یه محصول با factory - ساختار کامل
  // ═══════════════════════════════════════════════
  const withFactory = await col.findOne({ factory: { $nin: [null, ""] } });
  console.log("\n═══════════════════════════════════════════════");
  console.log("📦 Product WITH factory (full structure):");
  console.log("═══════════════════════════════════════════════");
  console.log(JSON.stringify(withFactory, null, 2));

  // ═══════════════════════════════════════════════
  // 3. بررسی تایپ source
  // ═══════════════════════════════════════════════
  const samples = await col
    .find({ $or: [{ factory: "" }, { factory: null }] })
    .limit(3)
    .toArray();
  console.log("\n═══════════════════════════════════════════════");
  console.log("📦 Source field type check:");
  console.log("═══════════════════════════════════════════════");
  samples.forEach((s, i) => {
    console.log(`\n--- Sample ${i + 1} ---`);
    console.log("  name:", s.name);
    console.log("  source type:", typeof s.source);
    console.log("  source value:", JSON.stringify(s.source));
    console.log("  category type:", typeof s.category);
    console.log("  category value:", JSON.stringify(s.category));
    console.log("  factory:", JSON.stringify(s.factory));
    console.log("  categorySlug:", s.categorySlug);
    console.log("  categoryTitle:", s.categoryTitle);
  });

  // ═══════════════════════════════════════════════
  // 4. لیست تمام فیلدهای یک محصول
  // ═══════════════════════════════════════════════
  console.log("\n═══════════════════════════════════════════════");
  console.log("📦 All field names of a product without factory:");
  console.log("═══════════════════════════════════════════════");
  if (noFactory) {
    Object.keys(noFactory).forEach((key) => {
      const val = noFactory[key];
      const type = Array.isArray(val) ? "array" : typeof val;
      const preview = JSON.stringify(val)?.substring(0, 120);
      console.log(`  ${key} (${type}): ${preview}`);
    });
  }

  await mongoose.disconnect();
}

inspect().catch(console.error);
