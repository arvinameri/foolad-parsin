// server/run-3.mjs
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();
await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
console.log("✅ MongoDB متصل شد\n");

// موقتاً فقط ۳ صفحه شکست‌خورده را override می‌کنیم
process.env.SCRAPE_ONLY = "coil-rebar,khamut,alloy-ingot";

const { runAllScrapers } = await import("./utils/scraper.js");
await runAllScrapers();

await mongoose.disconnect();
process.exit(0);
