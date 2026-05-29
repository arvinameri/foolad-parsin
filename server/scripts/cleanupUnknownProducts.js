// server/scripts/cleanupUnknownProducts.js
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const Product = require("../models/Product");

async function cleanup() {
  try {
    const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/foolad";
    await mongoose.connect(uri);
    console.log("🔗 اتصال به MongoDB برقرار شد\n");

    const count = await Product.countDocuments({ name: "نامشخص" });
    console.log(`📊 تعداد رکوردهای نامشخص: ${count}`);

    if (count > 0) {
      await Product.deleteMany({ name: "نامشخص" });
      console.log("🗑️  حذف شدند!");
    } else {
      console.log("✅ رکورد نامشخصی وجود ندارد");
    }

    await mongoose.disconnect();
    console.log("\n✅ اتمام کار");
  } catch (err) {
    console.error("❌ خطا:", err);
    process.exit(1);
  }
}

cleanup();
