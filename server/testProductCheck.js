// server/testProductCheck.js
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const mongoose = require("mongoose");
const Product = require("./models/Product");

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ اتصال به دیتابیس برقرار شد\n");

    // ── تعداد کل محصولات ──
    const totalCount = await Product.countDocuments();
    console.log(`📊 تعداد کل محصولات: ${totalCount}\n`);

    // ── یک نمونه محصول میلگرد سایز ۳۶ ──
    const sample36 = await Product.findOne({
      $or: [
        { categorySlug: /rebar.*36/i },
        { categorySlug: /size_rebar_36/i },
        { name: /میلگرد.*36/i },
        { size: "36" },
      ],
    });

    if (sample36) {
      console.log("=== نمونه محصول میلگرد ۳۶ ===");
      console.log(
        JSON.stringify(
          {
            _id: sample36._id,
            name: sample36.name,
            slug: sample36.slug,
            categorySlug: sample36.categorySlug,
            categoryTitle: sample36.categoryTitle,
            factory: sample36.factory,
            size: sample36.size,
            grade: sample36.grade,
            price: sample36.price,
            source: sample36.source,
          },
          null,
          2,
        ),
      );
    } else {
      console.log("❌ محصول میلگرد ۳۶ یافت نشد!");
    }

    console.log("\n");

    // ── ۵ محصول اول دیتابیس ──
    const first5 = await Product.find()
      .limit(5)
      .select(
        "name categorySlug categoryTitle factory size price source.fileName",
      );
    console.log("=== ۵ محصول اول دیتابیس ===");
    first5.forEach((p, i) => {
      console.log(
        `${i + 1}. name="${p.name}" | catSlug="${p.categorySlug}" | factory="${p.factory}" | size="${p.size}" | price=${p.price} | file="${p.source?.fileName || "N/A"}"`,
      );
    });

    console.log("\n");

    // ── لیست categorySlug‌های یونیک ──
    const uniqueSlugs = await Product.distinct("categorySlug");
    console.log(`=== ${uniqueSlugs.length} categorySlug یونیک ===`);
    uniqueSlugs.forEach((s) => console.log(`  - ${s}`));
  } catch (err) {
    console.error("❌ خطا:", err.message);
  } finally {
    await mongoose.disconnect();
    console.log("\n🔌 اتصال قطع شد");
  }
}

main();
