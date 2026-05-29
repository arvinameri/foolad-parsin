// server/models/index.js
const Category = require("./Category");
const Product = require("./Product");

// در صورت نیاز به این دو فایل، آن‌ها را نیز فراخوانی کنید
let ScrapedTable, ScrapedRow;
try {
  ScrapedTable = require("./ScrapedTable");
} catch (e) {}
try {
  ScrapedRow = require("./ScrapedRow");
} catch (e) {}

module.exports = {
  Category,
  Product,
  ScrapedTable,
  ScrapedRow,
};
