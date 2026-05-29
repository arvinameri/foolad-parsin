// server/peek.mjs
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();
await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);

const result = await mongoose.connection.db.collection("products").deleteMany({
  factory: "کارخانجات مختلف",
});
console.log(`✅ حذف شد: ${result.deletedCount} رکورد خراب`);
process.exit(0);
