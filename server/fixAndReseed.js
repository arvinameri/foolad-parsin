// server/fixAndReseed.js
const mongoose = require("mongoose");

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/foolad_db";

async function fix() {
  await mongoose.connect(MONGO_URI);
  console.log("✅ متصل شد");

  const db = mongoose.connection.db;
  const collection = db.collection("products");

  // 1) نمایش ایندکس‌های فعلی
  const indexes = await collection.indexes();
  console.log("\n📋 ایندکس‌های فعلی:");
  indexes.forEach((idx) => {
    console.log(
      `   - ${idx.name}: ${JSON.stringify(idx.key)} ${idx.unique ? "(UNIQUE)" : ""}`,
    );
  });

  // 2) حذف ایندکس slug اگر unique باشد
  const slugIndex = indexes.find(
    (idx) => idx.key && idx.key.slug !== undefined && idx.unique,
  );

  if (slugIndex) {
    console.log(`\n🗑️  حذف ایندکس unique: ${slugIndex.name}`);
    await collection.dropIndex(slugIndex.name);
    console.log("   ✅ حذف شد");
  } else {
    console.log("\n✅ ایندکس unique روی slug وجود ندارد");
  }

  // 3) حذف تمام داده‌ها
  const deleted = await collection.deleteMany({});
  console.log(`\n🗑️  ${deleted.deletedCount} سند حذف شد`);

  // 4) بررسی مجدد
  const newIndexes = await collection.indexes();
  console.log("\n📋 ایندکس‌های جدید:");
  newIndexes.forEach((idx) => {
    console.log(
      `   - ${idx.name}: ${JSON.stringify(idx.key)} ${idx.unique ? "(UNIQUE)" : ""}`,
    );
  });

  await mongoose.disconnect();
  console.log("\n✅ اتمام. حالا seedProducts.js را اجرا کنید.");
}

fix().catch(console.error);
