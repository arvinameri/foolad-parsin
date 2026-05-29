// server/fixCategorySlugs.js
const mongoose = require("mongoose");
const Product = require("./models/Product");
const path = require("path");

require("dotenv").config({ path: path.join(__dirname, ".env") });

const MONGO_URL = process.env.MONGO_URI;

console.log("DB URL:", MONGO_URL ? "Found ✅" : "NOT FOUND ❌");

const FIXES = {
  size_rebar_24: "rebar-24",
  size_rebar_26: "rebar-26",
  size_rebar_30: "rebar-30",
  size_rebar_34: "rebar-34",
  size_rebar_36: "rebar-36",
  size_rebar_38: "rebar-38",
  size_rebar_40: "rebar-40",
};

async function fix() {
  if (!MONGO_URL) {
    console.error("❌ No MongoDB URL found in .env file!");
    process.exit(1);
  }

  await mongoose.connect(MONGO_URL);
  console.log("Connected to DB ✅");

  for (const [oldSlug, newSlug] of Object.entries(FIXES)) {
    const result = await Product.updateMany(
      { categorySlug: { $regex: oldSlug } },
      { $set: { categorySlug: newSlug } },
    );
    console.log(
      `✅ "${oldSlug}*" → "${newSlug}" : ${result.modifiedCount} updated`,
    );
  }

  console.log("\n🎉 Done!");
  await mongoose.disconnect();
}

fix().catch(console.error);
