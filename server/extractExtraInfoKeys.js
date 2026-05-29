const fs = require("fs");

const data = JSON.parse(fs.readFileSync("products_sample.json", "utf8"));
const allKeys = new Set();

data.products.forEach((p) => {
  if (p.extra_info && typeof p.extra_info === "object") {
    Object.keys(p.extra_info).forEach((k) => allKeys.add(k));
  }
});

console.log(`\n🔑 ${allKeys.size} کلید یونیک در extra_info:\n`);
[...allKeys].sort().forEach((k) => console.log(`  - ${k}`));
