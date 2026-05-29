// server/fix.mjs رو اینطوری عوض کن:
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

await mongoose.connect(process.env.MONGO_URI);

const count = await mongoose.connection
  .collection("products")
  .countDocuments({});
console.log("📦 Total products:", count);

const cats = await mongoose.connection
  .collection("categories")
  .countDocuments({});
console.log("📁 Total categories:", cats);

await mongoose.disconnect();
process.exit(0);
