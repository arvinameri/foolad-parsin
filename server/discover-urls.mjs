// server/discover-urls.mjs
import { chromium } from "playwright";

// ─────────────────────────────────────────────────────────────────────────────
// تنظیمات
// ─────────────────────────────────────────────────────────────────────────────
const CONFIG = {
  timeout: 60_000, // 60 ثانیه برای هر صفحه
  retries: 3, // تعداد تلاش مجدد
  delayMin: 3_000, // حداقل تأخیر بین صفحات
  delayMax: 6_000, // حداکثر تأخیر
  retryDelay: 10_000, // تأخیر قبل از retry
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const randomDelay = () =>
  sleep(CONFIG.delayMin + Math.random() * (CONFIG.delayMax - CONFIG.delayMin));

// ─────────────────────────────────────────────────────────────────────────────
// صفحاتی که باید بررسی بشن (ریشه هر دسته‌بندی)
// ─────────────────────────────────────────────────────────────────────────────
const CATEGORY_ROOTS = [
  "https://ahanmelal.com/rebar",
  "https://ahanmelal.com/beam",
  "https://ahanmelal.com/sheet",
  "https://ahanmelal.com/pipe",
  "https://ahanmelal.com/profile",
  "https://ahanmelal.com/angle",
  "https://ahanmelal.com/channel",
  "https://ahanmelal.com/tbar",
  "https://ahanmelal.com/mesh",
  "https://ahanmelal.com/truss",
  "https://ahanmelal.com/wire",
  "https://ahanmelal.com/ingot",
  "https://ahanmelal.com", // homepage هم چک کن
];

// ─────────────────────────────────────────────────────────────────────────────
// تابع: گرفتن لینک‌های یک صفحه با retry
// ─────────────────────────────────────────────────────────────────────────────
const getLinksFromPage = async (page, url) => {
  for (let attempt = 1; attempt <= CONFIG.retries; attempt++) {
    try {
      await page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: CONFIG.timeout,
      });
      await sleep(1500);

      const links = await page.$$eval("a[href]", (els) =>
        els.map((a) => a.href),
      );

      return links.filter(
        (href) =>
          href.includes("ahanmelal.com") &&
          href.includes("-price") &&
          !href.includes("#") &&
          !href.includes("?") &&
          !href.includes("mailto"),
      );
    } catch (err) {
      console.log(
        `  ⚠️  تلاش ${attempt}/${CONFIG.retries} برای ${url}: ${err.message.slice(0, 40)}`,
      );
      if (attempt < CONFIG.retries) await sleep(CONFIG.retryDelay);
    }
  }
  return [];
};

// ─────────────────────────────────────────────────────────────────────────────
// تابع: تست یک صفحه قیمت با retry
// ─────────────────────────────────────────────────────────────────────────────
const testPricePage = async (page, url) => {
  for (let attempt = 1; attempt <= CONFIG.retries; attempt++) {
    try {
      await page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: CONFIG.timeout,
      });

      // scroll برای trigger lazy loading
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await sleep(1500);
      await page.evaluate(() => window.scrollTo(0, 0));
      await sleep(500);

      // صبر برای جدول
      await page
        .waitForSelector(".box-table-price", { timeout: 10_000 })
        .catch(() => {});

      const stats = await page.$$eval(".box-table-price", (containers) => {
        let factories = 0,
          products = 0;
        const factoryNames = [];
        const headers = [];
        const sampleRows = [];

        for (const c of containers) {
          const h2 = c.querySelector("h2.factorytitle");
          const rows = c.querySelectorAll(".tr.trbody");

          if (!h2 || rows.length === 0) continue;

          factories++;
          products += rows.length;
          factoryNames.push(h2.textContent.trim());

          // ستون‌های این جدول
          const ths = [...c.querySelectorAll(".tr.gridHeader .th")].map((th) =>
            th.textContent.trim(),
          );
          if (!headers.length) headers.push(...ths);

          // یک نمونه ردیف
          if (sampleRows.length < 2 && rows[0]) {
            const cells = [...rows[0].querySelectorAll(".td")].map((td) =>
              td.textContent.trim().slice(0, 20),
            );
            sampleRows.push(cells);
          }
        }

        return { factories, products, factoryNames, headers, sampleRows };
      });

      return { success: true, ...stats };
    } catch (err) {
      console.log(
        `    ↩️  تلاش ${attempt}/${CONFIG.retries}: ${err.message.slice(0, 50)}`,
      );
      if (attempt < CONFIG.retries) await sleep(CONFIG.retryDelay);
    }
  }
  return {
    success: false,
    factories: 0,
    products: 0,
    factoryNames: [],
    headers: [],
    sampleRows: [],
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────────────────────
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

const context = await browser.newContext({
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
  locale: "fa-IR",
  extraHTTPHeaders: {
    "Accept-Language": "fa-IR,fa;q=0.9,en;q=0.8",
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  },
});

const page = await context.newPage();

// block منابع غیرضروری
await page.route(
  "**/*.{png,jpg,jpeg,gif,webp,svg,woff,woff2,ttf,mp4,mp3,pdf}",
  (r) => r.abort(),
);
await page.route("**/google-analytics**", (r) => r.abort());
await page.route("**/googletagmanager**", (r) => r.abort());
await page.route("**/facebook**", (r) => r.abort());
await page.route("**/hotjar**", (r) => r.abort());
await page.route("**/clarity**", (r) => r.abort());

// ── مرحله ۱: کشف URLها ──────────────────────────────────────────────────────
console.log("🔍 مرحله ۱: کشف URLهای قیمت از صفحات ریشه...\n");

const allLinks = new Set();

for (const rootUrl of CATEGORY_ROOTS) {
  console.log(`  📂 ${rootUrl}`);
  const links = await getLinksFromPage(page, rootUrl);
  links.forEach((l) => allLinks.add(l));
  console.log(`     → ${links.length} لینک پیدا شد`);
  await randomDelay();
}

const uniqueLinks = [...allLinks].sort();
console.log(`\n✅ جمع: ${uniqueLinks.length} URL منحصربه‌فرد\n`);
console.log("لینک‌های پیدا شده:");
uniqueLinks.forEach((l) => console.log(" ", l));

// ── مرحله ۲: تست هر URL ─────────────────────────────────────────────────────
console.log("\n\n🧪 مرحله ۲: تست هر صفحه...\n");
console.log("═".repeat(80));

const results = [];

for (let i = 0; i < uniqueLinks.length; i++) {
  const url = uniqueLinks[i];
  console.log(`\n[${i + 1}/${uniqueLinks.length}] ${url}`);

  const result = await testPricePage(page, url);

  if (result.success && result.products > 0) {
    console.log(
      `  ✅ کارخانه: ${result.factories} | محصول: ${result.products}`,
    );
    console.log(
      `  🏭 کارخانه‌ها: ${result.factoryNames.slice(0, 3).join(" | ")}${result.factories > 3 ? "..." : ""}`,
    );
    console.log(`  📋 ستون‌ها: ${result.headers.join(" | ")}`);
    results.push({ url, ...result });
  } else if (result.success) {
    console.log(`  ⚠️  صفحه لود شد ولی جدول پیدا نشد`);
    results.push({ url, ...result, note: "no-table" });
  } else {
    console.log(`  ❌ بعد از ${CONFIG.retries} تلاش شکست خورد`);
    results.push({
      url,
      success: false,
      factories: 0,
      products: 0,
      note: "failed",
    });
  }

  await randomDelay();
}

await browser.close();

// ── مرحله ۳: گزارش نهایی ────────────────────────────────────────────────────
console.log("\n\n" + "═".repeat(80));
console.log("📊 گزارش نهایی");
console.log("═".repeat(80));

const success = results.filter((r) => r.products > 0);
const noTable = results.filter((r) => r.success && r.products === 0);
const failed = results.filter((r) => !r.success);

console.log(`\n✅ موفق (${success.length}):`);
success.forEach((r) =>
  console.log(`  ${r.url} | کارخانه: ${r.factories} | محصول: ${r.products}`),
);

if (noTable.length) {
  console.log(`\n⚠️  بدون جدول (${noTable.length}):`);
  noTable.forEach((r) => console.log(`  ${r.url}`));
}

if (failed.length) {
  console.log(`\n❌ شکست خورده (${failed.length}):`);
  failed.forEach((r) => console.log(`  ${r.url}`));
}

// ── خروجی آماده برای scraper.js ─────────────────────────────────────────────
console.log("\n\n" + "═".repeat(80));
console.log("📋 کپی این کد را در scraper.js بگذار:\n");
console.log("const SCRAPE_PAGES = [");
for (const r of success) {
  const parts = r.url.replace("https://ahanmelal.com/", "").split("/");
  const slug = parts[parts.length - 1].replace("-price", "");
  console.log(
    `  { categorySlug: "${slug}", url: "${r.url}" },  // ${r.factories} کارخانه | ${r.products} محصول`,
  );
}
console.log("];");

// ── ذخیره در فایل ───────────────────────────────────────────────────────────
import { writeFileSync } from "fs";
const output = {
  timestamp: new Date().toISOString(),
  total: uniqueLinks.length,
  success: success.length,
  failed: failed.length,
  pages: results,
};
writeFileSync("scrape-discovery-result.json", JSON.stringify(output, null, 2));
console.log("\n\n💾 نتایج کامل در فایل scrape-discovery-result.json ذخیره شد");
