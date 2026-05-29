// server/scripts/listSlugs.js
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config({ path: "../.env" }); // یا مسیر صحیح فایل env شما

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/foolad_db";

async function listSlugs() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ اتصال به دیتابیس برقرار شد\n");

    const db = mongoose.connection.db;
    const collection = db.collection("products");

    // --- ۱. بررسی تعداد کل محصولات ---
    const totalCount = await collection.countDocuments();
    console.log(`📦 تعداد کل محصولات: ${totalCount}\n`);

    // --- ۲. لیست تمام اسلاگ‌های یکتا ---
    const slugs = await collection.distinct("slug");
    console.log(`🏷️  تعداد اسلاگ‌های یکتا: ${slugs.length}`);
    console.log("─".repeat(50));
    slugs.forEach((slug, i) => {
      console.log(`  ${i + 1}. ${slug}`);
    });
    console.log("─".repeat(50));

    // --- ۳. بررسی فیلد categorySlug (اگر وجود دارد) ---
    const categorySlugs = await collection.distinct("categorySlug");
    if (categorySlugs.length > 0) {
      console.log(`\n📂 تعداد categorySlug‌های یکتا: ${categorySlugs.length}`);
      console.log("─".repeat(50));
      categorySlugs.forEach((cs, i) => {
        console.log(`  ${i + 1}. ${cs}`);
      });
      console.log("─".repeat(50));
    }

    // --- ۴. بررسی فیلد category ---
    const categories = await collection.distinct("category");
    if (categories.length > 0) {
      console.log(`\n📁 تعداد category‌های یکتا: ${categories.length}`);
      console.log("─".repeat(50));
      categories.forEach((cat, i) => {
        console.log(`  ${i + 1}. ${cat}`);
      });
      console.log("─".repeat(50));
    }

    // --- ۵. نمونه یک محصول کامل ---
    const sample = await collection.findOne({});
    console.log("\n📋 نمونه یک محصول (تمام فیلدها):");
    console.log("─".repeat(50));
    console.log(JSON.stringify(sample, null, 2));
    console.log("─".repeat(50));

    // --- ۶. بررسی isPriceVisible ---
    const visibleCount = await collection.countDocuments({
      isPriceVisible: true,
    });
    const hiddenCount = await collection.countDocuments({
      isPriceVisible: false,
    });
    const noFieldCount = await collection.countDocuments({
      isPriceVisible: { $exists: false },
    });
    console.log(`\n👁️  وضعیت isPriceVisible:`);
    console.log(`   ✅ true:          ${visibleCount}`);
    console.log(`   ❌ false:         ${hiddenCount}`);
    console.log(`   ❓ فیلد ندارد:   ${noFieldCount}`);
  } catch (err) {
    console.error("❌ خطا:", err.message);
  } finally {
    await mongoose.disconnect();
    console.log("\n🔌 اتصال قطع شد.");
  }
}

listSlugs();
