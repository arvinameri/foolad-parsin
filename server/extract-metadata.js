const fs = require("fs");
const path = require("path");

const scrapedJsonDir = path.join(__dirname, "scraped-json");
const outputDir = path.join(__dirname, "metadata");

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir);
}

const urls = new Set();
const factories = new Set();

const files = fs.readdirSync(scrapedJsonDir).filter((f) => f.endsWith(".json"));

files.forEach((file) => {
  const data = JSON.parse(
    fs.readFileSync(path.join(scrapedJsonDir, file), "utf8"),
  );

  if (data.url) urls.add(data.url);
  if (data.tables) {
    data.tables.forEach((table) => {
      if (table.name) factories.add(table.name);
    });
  }
});

fs.writeFileSync(
  path.join(outputDir, "urls.json"),
  JSON.stringify([...urls], null, 2),
  "utf8",
);

fs.writeFileSync(
  path.join(outputDir, "factories.json"),
  JSON.stringify([...factories], null, 2),
  "utf8",
);

console.log(`✓ استخراج شد: ${urls.size} URL و ${factories.size} کارخانه`);
console.log(`✓ فایل‌ها در پوشه metadata ذخیره شدند`);
