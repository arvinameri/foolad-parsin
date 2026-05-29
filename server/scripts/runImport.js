import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import { importAllJsonFiles } from "../utils/jsonImporter.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JSON_DIR = path.join(__dirname, "../scraped-json");

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB متصل شد");

    const result = await importAllJsonFiles(JSON_DIR);

    console.log("✅ Import تمام شد");
    console.log(result);

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("❌ خطا:", err);
    process.exit(1);
  }
}

run();
