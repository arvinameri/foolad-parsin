// server/testProducts.js
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

async function check() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected ✅");

  // اول ببینیم چه مدل‌هایی داریم
  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log(
    "\n📦 Collections:",
    collections.map((c) => c.name),
  );

  // محصولات رو مستقیم از collection بخون
  const productsCollection = mongoose.connection.db.collection("products");
  const total = await productsCollection.countDocuments();
  console.log("\n📊 Total products:", total);

  // ۵ تا محصول رندوم
  const samples = await productsCollection.find().limit(5).toArray();
  samples.forEach((p, i) => {
    console.log(`\n═══ Product ${i + 1} ═══`);
    console.log("Keys:", Object.keys(p));
    console.log("name:", p.name);
    console.log("factory:", p.factory);
    console.log("category:", p.category);
    console.log("categoryTitle:", p.categoryTitle);
    console.log("categorySlug:", p.categorySlug);
    console.log("level2:", p.level2);
  });

  // بررسی factory - چندتا خالیه، چندتا پر
  const withFactory = await productsCollection.countDocuments({
    factory: { $nin: [null, ""] },
  });
  const withoutFactory = await productsCollection.countDocuments({
    $or: [{ factory: null }, { factory: "" }, { factory: { $exists: false } }],
  });
  console.log("\n\n📊 Factory Stats:");
  console.log("✅ With factory:", withFactory);
  console.log("❌ Without factory:", withoutFactory);

  // نمونه‌هایی که factory دارن
  const withFactorySamples = await productsCollection
    .find({ factory: { $nin: [null, ""] } })
    .limit(3)
    .toArray();
  console.log("\n--- Samples WITH factory ---");
  withFactorySamples.forEach((p) => {
    console.log(`  ${p.name} → factory: "${p.factory}"`);
  });

  // نمونه‌هایی که factory ندارن
  const withoutFactorySamples = await productsCollection
    .find({ $or: [{ factory: null }, { factory: "" }] })
    .limit(3)
    .toArray();
  console.log("\n--- Samples WITHOUT factory ---");
  withoutFactorySamples.forEach((p) => {
    console.log(`  name: "${p.name}"`);
    console.log(`  categoryTitle: "${p.categoryTitle}"`);
    console.log(`  ALL fields:`, JSON.stringify(p, null, 2).substring(0, 500));
    console.log("  ---");
  });

  await mongoose.disconnect();
}

check().catch(console.error);
