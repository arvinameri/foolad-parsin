// server/run-scraper.mjs
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI;

console.log("🔌 اتصال به MongoDB...");
await mongoose.connect(MONGO_URI);
console.log("✅ MongoDB متصل شد\n");

const { runAllScrapers } = await import("./utils/scraper.js");
await runAllScrapers();

await mongoose.disconnect();
process.exit(0);
