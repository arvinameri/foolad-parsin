// server/checkFactories.js
const fs = require("fs");
const path = require("path");

const FACTORIES_FILE = path.join(__dirname, "metadata", "factories.json");

try {
  const data = JSON.parse(fs.readFileSync(FACTORIES_FILE, "utf-8"));
  console.log("📦 Type:", typeof data);
  console.log("📦 Is Array:", Array.isArray(data));

  if (Array.isArray(data)) {
    console.log("📦 Length:", data.length);
    console.log("\n--- First 20 items ---");
    data.slice(0, 20).forEach((item, i) => {
      console.log(
        `  ${i + 1}.`,
        typeof item === "string" ? item : JSON.stringify(item),
      );
    });
    console.log("\n--- Last 10 items ---");
    data.slice(-10).forEach((item, i) => {
      console.log(
        `  ${data.length - 10 + i + 1}.`,
        typeof item === "string" ? item : JSON.stringify(item),
      );
    });
  } else if (typeof data === "object") {
    const keys = Object.keys(data);
    console.log("📦 Keys count:", keys.length);
    console.log("📦 First 10 keys:", keys.slice(0, 10));
    keys.slice(0, 10).forEach((key) => {
      console.log(`  "${key}":`, JSON.stringify(data[key]).substring(0, 200));
    });
  }
} catch (e) {
  console.error("❌ Error:", e.message);

  // شاید فایل وجود نداره - بررسی metadata folder
  const metadataPath = path.join(__dirname, "metadata");
  if (fs.existsSync(metadataPath)) {
    console.log("\n📁 Files in metadata folder:");
    fs.readdirSync(metadataPath).forEach((f) => {
      const stat = fs.statSync(path.join(metadataPath, f));
      console.log(`  ${f} (${(stat.size / 1024).toFixed(1)} KB)`);
    });
  } else {
    console.log("❌ metadata folder does not exist!");
  }
}
