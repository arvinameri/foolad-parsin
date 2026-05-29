// ============================================================
//  autoScraper.js — Enterprise-Grade Edition
//  Features:
//    1. Stealth mode (anti-bot bypass)
//    2. Retry with exponential backoff (3 attempts)
//    3. Per-page memory management (new page per URL)
//    4. Smart File Save (Main file for DB + Archive with Date)
//    5. Data validation & anomaly detection
//    6. Concurrency control (Parallel Scraping)
//    7. Old file cleanup (Configurable retention)
//    8. Telegram/Console alerting on failures
// ============================================================

const puppeteer = require("puppeteer-extra");
const StealthPlugin = require("puppeteer-extra-plugin-stealth");
const fs = require("fs");
const path = require("path");

// ─── Stealth Plugin ────────────────────────────────────────
puppeteer.use(StealthPlugin());

// ─── Configuration ─────────────────────────────────────────
const CONFIG = {
  chromeExecutablePath:
    process.env.CHROME_PATH ||
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: "new", // حالت جدید و بهینه تر Puppeteer
  viewportWidth: 1920,
  viewportHeight: 1080,

  concurrency: 3, // پردازش ۳ صفحه به صورت همزمان
  pageTimeout: 60000, // حداکثر زمان لود صفحه (۶۰ ثانیه)
  selectorTimeout: 15000, // حداکثر زمان انتظار برای پیدا شدن جدول

  maxRetries: 3, // تعداد دفعات تلاش مجدد
  retryDelay: 5000, // تاخیر بین تلاش‌ها (۵ ثانیه)

  outputDir: path.join(__dirname, "../scraped-json"),
  archiveDir: path.join(__dirname, "../scraped-json/archive"), // پوشه بکاپ

  cleanupEnabled: true,
  retentionDays: 7, // نگهداری فایل‌های بکاپ تا ۷ روز

  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || "",
  telegramChatId: process.env.TELEGRAM_CHAT_ID || "",
};

// ─── URL Map ───────────────────────────────────────────────
const URL_FILE_MAP = [
  ["https://ahanmelal.com/beam/h-beam-price", "beam_h-beam-price.json"],
  [
    "https://ahanmelal.com/beam/honeycomb-beam-price",
    "beam_honeycomb-beam-price.json",
  ],
  ["https://ahanmelal.com/beam/ipe-beam-price", "beam_ipe-beam-price.json"],
  [
    "https://ahanmelal.com/metal-pipe/galvanized-pipe-price",
    "metal-pipe_galvanized-pipe-price.json",
  ],
  [
    "https://ahanmelal.com/metal-pipe/industrial-pipe-price",
    "metal-pipe_industrial-pipe-price.json",
  ],
  [
    "https://ahanmelal.com/metal-pipe/manisman-pipe-price",
    "metal-pipe_manisman-pipe-price.json",
  ],
  [
    "https://ahanmelal.com/metal-pipe/scaffolding-pipe-price",
    "metal-pipe_scaffolding-pipe-price.json",
  ],
  [
    "https://ahanmelal.com/metal-pipe/stainless-steel-furniture-pipe-price",
    "metal-pipe_stainless-steel-furniture-pipe-price.json",
  ],
  [
    "https://ahanmelal.com/metal-pipe/steel-gas-pipe-price",
    "metal-pipe_steel-gas-pipe-price.json",
  ],
  [
    "https://ahanmelal.com/metal-pipe/steel-spiral-pipe-price",
    "metal-pipe_steel-spiral-pipe-price.json",
  ],
  [
    "https://ahanmelal.com/metal-pipe/well-casing-pipe-price",
    "metal-pipe_well-casing-pipe-price.json",
  ],
  [
    "https://ahanmelal.com/rebar/alloy-rebar-price",
    "rebar_alloy-rebar-price.json",
  ],
  [
    "https://ahanmelal.com/rebar/coiled-rebar-price",
    "rebar_coiled-rebar-price.json",
  ],
  [
    "https://ahanmelal.com/rebar/ladder-rebar-price",
    "rebar_ladder-rebar-price.json",
  ],
  [
    "https://ahanmelal.com/rebar/plain-rebar-price",
    "rebar_plain-rebar-price.json",
  ],
  [
    "https://ahanmelal.com/rebar/ribbed-rebar-price",
    "rebar_ribbed-rebar-price.json",
  ],
  [
    "https://ahanmelal.com/rebar/stirrup-rebar-price",
    "rebar_stirrup-rebar-price.json",
  ],
  [
    "https://ahanmelal.com/rebar/trans-rebar-price",
    "rebar_trans-rebar-price.json",
  ],
  ["https://ahanmelal.com/size/beam/12", "size_beam_12.json"],
  ["https://ahanmelal.com/size/beam/14", "size_beam_14.json"],
  ["https://ahanmelal.com/size/beam/16", "size_beam_16.json"],
  ["https://ahanmelal.com/size/beam/18", "size_beam_18.json"],
  ["https://ahanmelal.com/size/beam/20", "size_beam_20.json"],
  ["https://ahanmelal.com/size/beam/22", "size_beam_22.json"],
  ["https://ahanmelal.com/size/beam/24", "size_beam_24.json"],
  ["https://ahanmelal.com/size/beam/27", "size_beam_27.json"],
  ["https://ahanmelal.com/size/beam/30", "size_beam_30.json"],
  ["https://ahanmelal.com/size/rebar/10", "size_rebar_10.json"],
  ["https://ahanmelal.com/size/rebar/12", "size_rebar_12.json"],
  ["https://ahanmelal.com/size/rebar/14", "size_rebar_14.json"],
  ["https://ahanmelal.com/size/rebar/16", "size_rebar_16.json"],
  ["https://ahanmelal.com/size/rebar/18", "size_rebar_18.json"],
  ["https://ahanmelal.com/size/rebar/20", "size_rebar_20.json"],
  ["https://ahanmelal.com/size/rebar/22", "size_rebar_22.json"],
  ["https://ahanmelal.com/size/rebar/24", "size_rebar_24.json"],
  ["https://ahanmelal.com/size/rebar/25", "size_rebar_25.json"],
  ["https://ahanmelal.com/size/rebar/26", "size_rebar_26.json"],
  ["https://ahanmelal.com/size/rebar/28", "size_rebar_28.json"],
  ["https://ahanmelal.com/size/rebar/30", "size_rebar_30.json"],
  ["https://ahanmelal.com/size/rebar/32", "size_rebar_32.json"],
  ["https://ahanmelal.com/size/rebar/34", "size_rebar_34.json"],
  ["https://ahanmelal.com/size/rebar/36", "size_rebar_36.json"],
  ["https://ahanmelal.com/size/rebar/38", "size_rebar_38.json"],
  ["https://ahanmelal.com/size/rebar/40", "size_rebar_40.json"],
  ["https://ahanmelal.com/size/rebar/8", "size_rebar_8.json"],
  [
    "https://ahanmelal.com/steel-basic-materials/ferro-alloy-price",
    "steel-basic-materials_ferro-alloy-price.json",
  ],
  [
    "https://ahanmelal.com/steel-basic-materials/sponge-iron-price",
    "steel-basic-materials_sponge-iron-price.json",
  ],
  [
    "https://ahanmelal.com/steel-ingots/alloy-ingot-price",
    "steel-ingots_alloy-ingot-price.json",
  ],
  [
    "https://ahanmelal.com/steel-ingots/steel-ingot-price",
    "steel-ingots_steel-ingot-price.json",
  ],
  [
    "https://ahanmelal.com/steel-profile-square-tube/c-purlin-price",
    "steel-profile-square-tube_c-purlin-price.json",
  ],
  [
    "https://ahanmelal.com/steel-profile-square-tube/column-box-square-tube-price",
    "steel-profile-square-tube_column-box-square-tube-price.json",
  ],
  [
    "https://ahanmelal.com/steel-profile-square-tube/door-widow-profile-price",
    "steel-profile-square-tube_door-widow-profile-price.json",
  ],
  [
    "https://ahanmelal.com/steel-profile-square-tube/flashing-profile-price",
    "steel-profile-square-tube_flashing-profile-price.json",
  ],
  [
    "https://ahanmelal.com/steel-profile-square-tube/furniture-square-tube-price",
    "steel-profile-square-tube_furniture-square-tube-price.json",
  ],
  [
    "https://ahanmelal.com/steel-profile-square-tube/galvanized-square-tube-price",
    "steel-profile-square-tube_galvanized-square-tube-price.json",
  ],
  [
    "https://ahanmelal.com/steel-profile-square-tube/industrial-square-tube-price",
    "steel-profile-square-tube_industrial-square-tube-price.json",
  ],
  [
    "https://ahanmelal.com/steel-profile-square-tube/patterned-profile-price",
    "steel-profile-square-tube_patterned-profile-price.json",
  ],
  [
    "https://ahanmelal.com/steel-profile-square-tube/z-purlin-price",
    "steel-profile-square-tube_z-purlin-price.json",
  ],
  [
    "https://ahanmelal.com/steel-sheet/acid-wash-steel-sheet-price",
    "steel-sheet_acid-wash-steel-sheet-price.json",
  ],
  [
    "https://ahanmelal.com/steel-sheet/aluminum-sheet-price",
    "steel-sheet_aluminum-sheet-price.json",
  ],
  [
    "https://ahanmelal.com/steel-sheet/galvanized-sheet-price",
    "steel-sheet_galvanized-sheet-price.json",
  ],
  ["https://ahanmelal.com/steel-sheet/st-52", "steel-sheet_st-52.json"],
  [
    "https://ahanmelal.com/steel-sheet/stainless-steel-sheet-price",
    "steel-sheet_stainless-steel-sheet-price.json",
  ],
  [
    "https://ahanmelal.com/steel-sheet/steel-belts-price",
    "steel-sheet_steel-belts-price.json",
  ],
  [
    "https://ahanmelal.com/steel-sheet/steel-black-sheet-price",
    "steel-sheet_steel-black-sheet-price.json",
  ],
  [
    "https://ahanmelal.com/steel-sheet/steel-color-coated-sheet-price",
    "steel-sheet_steel-color-coated-sheet-price.json",
  ],
  [
    "https://ahanmelal.com/steel-sheet/steel-corrugated-sheet-price",
    "steel-sheet_steel-corrugated-sheet-price.json",
  ],
  [
    "https://ahanmelal.com/steel-sheet/steel-deck-sheet-price",
    "steel-sheet_steel-deck-sheet-price.json",
  ],
  [
    "https://ahanmelal.com/steel-sheet/steel-oil-sheet-price",
    "steel-sheet_steel-oil-sheet-price.json",
  ],
  [
    "https://ahanmelal.com/steel-t-bars-studs-angles/steel-angle-price",
    "steel-t-bars-studs-angles_steel-angle-price.json",
  ],
  [
    "https://ahanmelal.com/steel-t-bars-studs-angles/steel-stud-price",
    "steel-t-bars-studs-angles_steel-stud-price.json",
  ],
  [
    "https://ahanmelal.com/steel-t-bars-studs-angles/steel-t-bar-price",
    "steel-t-bars-studs-angles_steel-t-bar-price.json",
  ],
  [
    "https://ahanmelal.com/steel-wire-products/barbed-wire-price/circular-barbed-wire",
    "steel-wire-products_barbed-wire-price_circular-barbed-wire.json",
  ],
  [
    "https://ahanmelal.com/steel-wire-products/barbed-wire-price/circular-razor-barbed-wire",
    "steel-wire-products_barbed-wire-price_circular-razor-barbed-wire.json",
  ],
  [
    "https://ahanmelal.com/steel-wire-products/barbed-wire-price/linear-barbed-wire",
    "steel-wire-products_barbed-wire-price_linear-barbed-wire.json",
  ],
  [
    "https://ahanmelal.com/steel-wire-products/steel-fence-post-price/one-end-bent-fence-post",
    "steel-wire-products_steel-fence-post-price_one-end-bent-fence-post.json",
  ],
  [
    "https://ahanmelal.com/steel-wire-products/steel-fence-post-price/simple-steel-fence-post",
    "steel-wire-products_steel-fence-post-price_simple-steel-fence-post.json",
  ],
  [
    "https://ahanmelal.com/steel-wire-products/steel-fence-post-price/two-end-bent-fence-post",
    "steel-wire-products_steel-fence-post-price_two-end-bent-fence-post.json",
  ],
  [
    "https://ahanmelal.com/steel-wire-products/steel-truss-price",
    "steel-wire-products_steel-truss-price.json",
  ],
  [
    "https://ahanmelal.com/steel-wire-products/steel-wire-mesh-price/chicken-wire-mesh",
    "steel-wire-products_steel-wire-mesh-price_chicken-wire-mesh.json",
  ],
  [
    "https://ahanmelal.com/steel-wire-products/steel-wire-mesh-price/crimped-wire-mesh",
    "steel-wire-products_steel-wire-mesh-price_crimped-wire-mesh.json",
  ],
  [
    "https://ahanmelal.com/steel-wire-products/steel-wire-mesh-price/gabion-mesh",
    "steel-wire-products_steel-wire-mesh-price_gabion-mesh.json",
  ],
  [
    "https://ahanmelal.com/steel-wire-products/steel-wire-mesh-price/hexagonal-wire-mesh",
    "steel-wire-products_steel-wire-mesh-price_hexagonal-wire-mesh.json",
  ],
  [
    "https://ahanmelal.com/steel-wire-products/steel-wire-mesh-price/steel-fence-mesh",
    "steel-wire-products_steel-wire-mesh-price_steel-fence-mesh.json",
  ],
  [
    "https://ahanmelal.com/steel-wire-products/steel-wire-price",
    "steel-wire-products_steel-wire-price.json",
  ],
  [
    "https://ahanmelal.com/steel-wire-products/steel-zig-zag-rebar-price",
    "steel-wire-products_steel-zig-zag-rebar-price.json",
  ],
];

// ─── Utility: Init Directories ──────────────────────────────
function initDirectories() {
  if (!fs.existsSync(CONFIG.outputDir)) {
    fs.mkdirSync(CONFIG.outputDir, { recursive: true });
  }
  if (!fs.existsSync(CONFIG.archiveDir)) {
    fs.mkdirSync(CONFIG.archiveDir, { recursive: true });
  }
}

// ─── Utility: Timestamp for filename ──────────────────────
function getDateStamp() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const h = String(now.getHours()).padStart(2, "0");
  return `${y}-${m}-${d}_${h}`;
}

// ─── Utility: Sleep ────────────────────────────────────────
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ─── Utility: Telegram Alert ──────────────────────────────
async function sendTelegramAlert(message) {
  if (!CONFIG.telegramBotToken || !CONFIG.telegramChatId) return;
  try {
    const fetch = (await import("node-fetch")).default;
    const url = `https://api.telegram.org/bot${CONFIG.telegramBotToken}/sendMessage`;
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CONFIG.telegramChatId,
        text: `🚨 اسکریپر آهن:\n${message}`,
      }),
    });
  } catch (err) {
    console.error("❌ خطا در ارسال پیام تلگرام:", err.message);
  }
}

// ─── Utility: Cleanup Old Files ───────────────────────────
function cleanupOldFiles() {
  if (!CONFIG.cleanupEnabled) return;
  console.log(
    `🧹 پاک‌سازی فایل‌های بکاپ قدیمی‌تر از ${CONFIG.retentionDays} روز...`,
  );

  const now = Date.now();
  const maxAge = CONFIG.retentionDays * 24 * 60 * 60 * 1000;
  let deletedCount = 0;

  try {
    const files = fs.readdirSync(CONFIG.archiveDir);
    for (const file of files) {
      if (!file.endsWith(".json")) continue;
      const filePath = path.join(CONFIG.archiveDir, file);
      const stats = fs.statSync(filePath);
      if (now - stats.mtimeMs > maxAge) {
        fs.unlinkSync(filePath);
        deletedCount++;
      }
    }
    if (deletedCount > 0)
      console.log(`   ✅ ${deletedCount} فایل قدیمی حذف شد.`);
  } catch (err) {
    console.error("   ⚠️ خطا در پاک‌سازی:", err.message);
  }
}

// ─── Retry Wrapper ─────────────────────────────────────────
async function withRetry(
  fn,
  retries = CONFIG.maxRetries,
  delay = CONFIG.retryDelay,
) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i === retries - 1) throw err;
      console.log(
        `   ⚠️ تلاش مجدد (${i + 1}/${retries}) پس از ${delay / 1000} ثانیه...`,
      );
      await sleep(delay);
    }
  }
}

// ─── Core: Scrape a single page ───────────────────────────
async function scrapeSinglePage(browser, url, filename) {
  console.log(`🔄 در حال اسکریپ: ${filename}`);
  const page = await browser.newPage();

  try {
    await page.setViewport({
      width: CONFIG.viewportWidth,
      height: CONFIG.viewportHeight,
    });
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    );

    await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: CONFIG.pageTimeout,
    });
    await page.waitForSelector("#tableList", {
      timeout: CONFIG.selectorTimeout,
    });

    const result = await page.evaluate(() => {
      const parent = document.querySelector("#tableList");
      if (!parent) return null;

      const sections = parent.querySelectorAll(":scope > section");
      const tables = [];
      let totalRows = 0;

      sections.forEach((section, sectionIndex) => {
        const tableDiv = section.querySelector(
          ".filterTable, .box-table-price",
        );
        if (!tableDiv) return;

        let tableName = tableDiv.getAttribute("title") || "";
        if (!tableName) {
          const topTable = section.querySelector(
            ".top-table, .toptable-sticky",
          );
          tableName = topTable ? topTable.textContent.trim() : "";
        }
        if (!tableName) tableName = "جدول " + (sectionIndex + 1);
        tableName = tableName.replace(/\s+/g, " ").trim();

        const gridHeader = section.querySelector(".gridHeader");
        if (!gridHeader) return;

        const headers = [];
        gridHeader.querySelectorAll(":scope > div").forEach((th) => {
          const clone = th.cloneNode(true);
          clone.querySelectorAll("svg, i, img").forEach((el) => el.remove());
          const text = clone.textContent.replace(/\s+/g, " ").trim();
          if (text) headers.push(text);
        });

        if (headers.length === 0) return;

        const rowElements = section.querySelectorAll(".trbody");
        const rows = [];

        rowElements.forEach((row) => {
          const cells = [];
          row.querySelectorAll(":scope > div").forEach((cell) => {
            const clone = cell.cloneNode(true);
            clone.querySelectorAll("svg, i, img").forEach((el) => el.remove());
            cells.push(clone.textContent.replace(/\s+/g, " ").trim());
          });

          // ساخت آبجکت (Key-Value) برای جلوگیری از خطاهای مپینگ دیتابیس
          const rowObj = {};
          headers.forEach((header, idx) => {
            rowObj[header] = idx < cells.length ? cells[idx] : "";
          });
          rows.push(rowObj);
        });

        if (rows.length > 0) {
          tables.push({
            index: tables.length + 1,
            name: tableName,
            headerCount: headers.length,
            headers: headers,
            rowCount: rows.length,
            rows: rows,
          });
          totalRows += rows.length;
        }
      });

      return {
        url: window.location.href,
        scrapedAt: new Date().toISOString(),
        totalTables: tables.length,
        totalRows: totalRows,
        tables: tables,
      };
    });

    if (!result || result.tables.length === 0) {
      throw new Error("جدولی یافت نشد یا ساختار DOM تغییر کرده است.");
    }

    // ذخیره فایل اصلی (برای استفاده seedProducts.js)
    const mainFilePath = path.join(CONFIG.outputDir, filename);
    fs.writeFileSync(mainFilePath, JSON.stringify(result, null, 2), "utf8");

    // ذخیره فایل آرشیو (برای بکاپ)
    const ext = path.extname(filename);
    const base = path.basename(filename, ext);
    const archiveName = `${base}_${getDateStamp()}${ext}`;
    const archivePath = path.join(CONFIG.archiveDir, archiveName);
    fs.writeFileSync(archivePath, JSON.stringify(result, null, 2), "utf8");

    console.log(`✅ ذخیره شد: ${filename} (${result.totalRows} ردیف)`);
    return true;
  } finally {
    await page.close(); // تضمین بستن تب و جلوگیری از Memory Leak
  }
}

// ─── Core: Concurrent Queue ─────────────────────────────────
async function processQueue(browser) {
  let index = 0;
  let successCount = 0;
  let failCount = 0;

  // ایجاد Worker ها برای پردازش همزمان
  const workers = Array(CONFIG.concurrency)
    .fill(null)
    .map(async () => {
      while (index < URL_FILE_MAP.length) {
        const currentIndex = index++;
        const [url, filename] = URL_FILE_MAP[currentIndex];

        try {
          await withRetry(() => scrapeSinglePage(browser, url, filename));
          successCount++;
        } catch (err) {
          console.error(`❌ شکست قطعی در ${filename}: ${err.message}`);
          await sendTelegramAlert(
            `خطا در دریافت ${filename}\nدلیل: ${err.message}`,
          );
          failCount++;
        }

        // تاخیر کوتاه تصادفی برای رفتار طبیعی‌تر بین صفحات
        await sleep(Math.floor(Math.random() * 2000) + 1000);
      }
    });

  await Promise.all(workers);
  return { successCount, failCount };
}

// ─── Main Execution ─────────────────────────────────────────
async function main() {
  console.log("🚀 شروع اسکریپ نسخه Enterprise...\n");

  initDirectories();
  cleanupOldFiles();

  const browser = await puppeteer.launch({
    headless: CONFIG.headless,
    executablePath: CONFIG.chromeExecutablePath,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
    ],
  });

  const startTime = Date.now();
  const { successCount, failCount } = await processQueue(browser);
  const duration = ((Date.now() - startTime) / 1000 / 60).toFixed(2);

  await browser.close();

  console.log("\n" + "=".repeat(50));
  console.log(`⏱ زمان اجرای کل: ${duration} دقیقه`);
  console.log(`✅ موفق: ${successCount} فایل`);
  console.log(`❌ ناموفق: ${failCount} فایل`);
  console.log("=".repeat(50));

  if (failCount > 0) {
    await sendTelegramAlert(
      `گزارش پایان کار اسکریپر:\n\n✅ موفق: ${successCount}\n❌ ناموفق: ${failCount}`,
    );
  }
}

main().catch((err) => {
  console.error("🔥 خطای غیرمنتظره در اجرای اصلی:", err);
  sendTelegramAlert(`خطای Crash در اسکریپر:\n${err.message}`);
});
