// server/scraper.mjs
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  آهن ملل — اسکرپر قیمت آهن‌آلات
//  نسخه ۳.۱ — پوشش کامل ۴۸ صفحه | ۱۸۲ کارخانه | ~۲۴۰۰ محصول
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { chromium } from "playwright";
import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";

// ─────────────────────────────────────────────────────────
//  تنظیمات
// ─────────────────────────────────────────────────────────
const CFG = {
  timeout: 60_000,
  retries: 3,
  delayMin: 2_500,
  delayMax: 5_000,
  retryDelay: 12_000,
  outputDir: "./scraped-data",
};

// ─────────────────────────────────────────────────────────
//  لیست کامل ۴۸ صفحه
// ─────────────────────────────────────────────────────────
const SCRAPE_PAGES = [
  // ── میلگرد ──────────────────────────────────────────────
  {
    slug: "ribbed-rebar",
    category: "میلگرد",
    url: "https://ahanmelal.com/rebar/ribbed-rebar-price",
  },
  {
    slug: "plain-rebar",
    category: "میلگرد",
    url: "https://ahanmelal.com/rebar/plain-rebar-price",
  },
  {
    slug: "coiled-rebar",
    category: "میلگرد",
    url: "https://ahanmelal.com/rebar/coiled-rebar-price",
  },
  {
    slug: "alloy-rebar",
    category: "میلگرد",
    url: "https://ahanmelal.com/rebar/alloy-rebar-price",
  },
  {
    slug: "trans-rebar",
    category: "میلگرد",
    url: "https://ahanmelal.com/rebar/trans-rebar-price",
  },
  {
    slug: "stirrup-rebar",
    category: "میلگرد",
    url: "https://ahanmelal.com/rebar/stirrup-rebar-price",
  },
  {
    slug: "ladder-rebar",
    category: "میلگرد",
    url: "https://ahanmelal.com/rebar/ladder-rebar-price",
  },
  // ── تیرآهن ──────────────────────────────────────────────
  {
    slug: "ipe-beam",
    category: "تیرآهن",
    url: "https://ahanmelal.com/beam/ipe-beam-price",
  },
  {
    slug: "h-beam",
    category: "تیرآهن",
    url: "https://ahanmelal.com/beam/h-beam-price",
  },
  {
    slug: "honeycomb-beam",
    category: "تیرآهن",
    url: "https://ahanmelal.com/beam/honeycomb-beam-price",
  },
  // ── ورق ─────────────────────────────────────────────────
  {
    slug: "black-sheet",
    category: "ورق",
    url: "https://ahanmelal.com/steel-sheet/steel-black-sheet-price",
  },
  {
    slug: "galvanized-sheet",
    category: "ورق",
    url: "https://ahanmelal.com/steel-sheet/galvanized-sheet-price",
  },
  {
    slug: "deck-sheet",
    category: "ورق",
    url: "https://ahanmelal.com/steel-sheet/steel-deck-sheet-price",
  },
  {
    slug: "corrugated-sheet",
    category: "ورق",
    url: "https://ahanmelal.com/steel-sheet/steel-corrugated-sheet-price",
  },
  {
    slug: "color-sheet",
    category: "ورق",
    url: "https://ahanmelal.com/steel-sheet/steel-color-coated-sheet-price",
  },
  {
    slug: "stainless-sheet",
    category: "ورق",
    url: "https://ahanmelal.com/steel-sheet/stainless-steel-sheet-price",
  },
  {
    slug: "aluminum-sheet",
    category: "ورق",
    url: "https://ahanmelal.com/steel-sheet/aluminum-sheet-price",
  },
  {
    slug: "oil-sheet",
    category: "ورق",
    url: "https://ahanmelal.com/steel-sheet/steel-oil-sheet-price",
  },
  {
    slug: "acid-wash-sheet",
    category: "ورق",
    url: "https://ahanmelal.com/steel-sheet/acid-wash-steel-sheet-price",
  },
  {
    slug: "steel-belts",
    category: "ورق",
    url: "https://ahanmelal.com/steel-sheet/steel-belts-price",
  },
  // ── لوله ────────────────────────────────────────────────
  {
    slug: "industrial-pipe",
    category: "لوله",
    url: "https://ahanmelal.com/metal-pipe/industrial-pipe-price",
  },
  {
    slug: "manisman-pipe",
    category: "لوله",
    url: "https://ahanmelal.com/metal-pipe/manisman-pipe-price",
  },
  {
    slug: "gas-pipe",
    category: "لوله",
    url: "https://ahanmelal.com/metal-pipe/steel-gas-pipe-price",
  },
  {
    slug: "spiral-pipe",
    category: "لوله",
    url: "https://ahanmelal.com/metal-pipe/steel-spiral-pipe-price",
  },
  {
    slug: "furniture-pipe",
    category: "لوله",
    url: "https://ahanmelal.com/metal-pipe/stainless-steel-furniture-pipe-price",
  },
  {
    slug: "galvanized-pipe",
    category: "لوله",
    url: "https://ahanmelal.com/metal-pipe/galvanized-pipe-price",
  },
  {
    slug: "well-pipe",
    category: "لوله",
    url: "https://ahanmelal.com/metal-pipe/well-casing-pipe-price",
  },
  {
    slug: "scaffolding-pipe",
    category: "لوله",
    url: "https://ahanmelal.com/metal-pipe/scaffolding-pipe-price",
  },
  // ── پروفیل و قوطی ───────────────────────────────────────
  {
    slug: "industrial-tube",
    category: "پروفیل",
    url: "https://ahanmelal.com/steel-profile-square-tube/industrial-square-tube-price",
  },
  {
    slug: "column-tube",
    category: "پروفیل",
    url: "https://ahanmelal.com/steel-profile-square-tube/column-box-square-tube-price",
  },
  {
    slug: "galvanized-tube",
    category: "پروفیل",
    url: "https://ahanmelal.com/steel-profile-square-tube/galvanized-square-tube-price",
  },
  {
    slug: "furniture-tube",
    category: "پروفیل",
    url: "https://ahanmelal.com/steel-profile-square-tube/furniture-square-tube-price",
  },
  {
    slug: "c-purlin",
    category: "پروفیل",
    url: "https://ahanmelal.com/steel-profile-square-tube/c-purlin-price",
  },
  {
    slug: "flashing-profile",
    category: "پروفیل",
    url: "https://ahanmelal.com/steel-profile-square-tube/flashing-profile-price",
  },
  {
    slug: "door-profile",
    category: "پروفیل",
    url: "https://ahanmelal.com/steel-profile-square-tube/door-widow-profile-price",
  },
  {
    slug: "z-purlin",
    category: "پروفیل",
    url: "https://ahanmelal.com/steel-profile-square-tube/z-purlin-price",
  },
  {
    slug: "patterned-profile",
    category: "پروفیل",
    url: "https://ahanmelal.com/steel-profile-square-tube/patterned-profile-price",
  },
  // ── نبشی / ناودانی / سپری ────────────────────────────────
  {
    slug: "steel-angle",
    category: "نبشی",
    url: "https://ahanmelal.com/steel-t-bars-studs-angles/steel-angle-price",
  },
  {
    slug: "steel-stud",
    category: "ناودانی",
    url: "https://ahanmelal.com/steel-t-bars-studs-angles/steel-stud-price",
  },
  {
    slug: "steel-t-bar",
    category: "سپری",
    url: "https://ahanmelal.com/steel-t-bars-studs-angles/steel-t-bar-price",
  },
  // ── محصولات سیمی ─────────────────────────────────────────
  {
    slug: "wire-mesh",
    category: "توری",
    url: "https://ahanmelal.com/steel-wire-products/steel-wire-mesh-price",
  },
  {
    slug: "steel-wire",
    category: "سیم",
    url: "https://ahanmelal.com/steel-wire-products/steel-wire-price",
  },
  {
    slug: "fence-post",
    category: "سیم",
    url: "https://ahanmelal.com/steel-wire-products/steel-fence-post-price",
  },
  {
    slug: "barbed-wire",
    category: "سیم",
    url: "https://ahanmelal.com/steel-wire-products/barbed-wire-price",
  },
  {
    slug: "zig-zag-rebar",
    category: "سیم",
    url: "https://ahanmelal.com/steel-wire-products/steel-zig-zag-rebar-price",
  },
  // ── شمش / مواد اولیه ─────────────────────────────────────
  {
    slug: "steel-ingot",
    category: "شمش",
    url: "https://ahanmelal.com/steel-ingots/steel-ingot-price",
  },
  {
    slug: "sponge-iron",
    category: "شمش",
    url: "https://ahanmelal.com/steel-basic-materials/sponge-iron-price",
  },
  {
    slug: "ferro-alloy",
    category: "شمش",
    url: "https://ahanmelal.com/steel-basic-materials/ferro-alloy-price",
  },
];

// ─────────────────────────────────────────────────────────
//  ابزارها
// ─────────────────────────────────────────────────────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const randomDelay = () =>
  sleep(CFG.delayMin + Math.random() * (CFG.delayMax - CFG.delayMin));

const log = {
  info: (...a) => console.log("\x1b[36m%s\x1b[0m", ...a),
  ok: (...a) => console.log("\x1b[32m%s\x1b[0m", ...a),
  warn: (...a) => console.log("\x1b[33m%s\x1b[0m", ...a),
  err: (...a) => console.log("\x1b[31m%s\x1b[0m", ...a),
  plain: (...a) => console.log(...a),
};

// ─────────────────────────────────────────────────────────
//  تابع اصلی scrape یک صفحه
// ─────────────────────────────────────────────────────────
async function scrapePage(page, pageInfo) {
  const { slug, category, url } = pageInfo;

  for (let attempt = 1; attempt <= CFG.retries; attempt++) {
    try {
      // ── بارگذاری صفحه ──────────────────────────────────
      await page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: CFG.timeout,
      });

      // ── scroll برای lazy loading ───────────────────────
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await sleep(1200);
      await page.evaluate(() => window.scrollTo(0, 0));
      await sleep(400);

      // ── صبر برای جدول ─────────────────────────────────
      await page
        .waitForSelector(".box-table-price", { timeout: 15_000 })
        .catch(() => {});

      // ── استخراج داده — یک آبجکت به جای چند آرگومان ───
      const result = await page.$$eval(
        ".box-table-price",
        (containers, { cat, sl }) => {
          const factories = [];

          for (const container of containers) {
            // نام کارخانه
            const h2 = container.querySelector("h2.factorytitle");
            if (!h2) continue;
            const factoryName = h2.textContent.trim();

            // هدرها
            const headerEls = container.querySelectorAll(".tr.gridHeader .th");
            if (headerEls.length === 0) continue;
            const headers = [...headerEls].map((th) => th.textContent.trim());

            // ردیف‌ها
            const rowEls = container.querySelectorAll(".tr.trbody");
            if (rowEls.length === 0) continue;

            const products = [];

            for (const row of rowEls) {
              const cells = [...row.querySelectorAll(".td")].map((td) =>
                td.textContent.replace(/\s+/g, " ").trim(),
              );

              const obj = {
                _factory: factoryName,
                _category: cat,
                _slug: sl,
              };

              // مپ هدر → سلول (برش overflow)
              headers.forEach((header, i) => {
                if (["ردیف", "نمودار", "نوسان"].includes(header)) return;
                obj[header] = cells[i] ?? "";
              });

              // قیمت
              const rawPrice = cells[cells.length - 1] ?? "";
              obj["قیمت_خام"] = rawPrice;
              obj["قیمت_عددی"] =
                parseInt(rawPrice.replace(/[,،\s]/g, ""), 10) || null;
              obj["تماس_بگیرید"] = ["تماس بگیرید", "توقف", "-"].includes(
                rawPrice.trim(),
              );

              // تاریخ بروزرسانی
              const updateIdx = headers.indexOf("به روز رسانی");
              obj["آخرین_بروزرسانی"] =
                updateIdx >= 0 ? (cells[updateIdx] ?? "") : "";

              products.push(obj);
            }

            factories.push({ factoryName, headers, products });
          }

          return factories;
        },
        { cat: category, sl: slug }, // ← یک آبجکت
      );

      // ── بررسی خالی بودن ───────────────────────────────
      if (!result || result.length === 0) {
        log.warn(`  ⚠️  [${attempt}] بدون جدول — ${slug}`);
        if (attempt < CFG.retries) {
          await sleep(CFG.retryDelay);
          continue;
        }
        return null;
      }

      const totalProducts = result.reduce((s, f) => s + f.products.length, 0);

      return {
        slug,
        category,
        url,
        scrapedAt: new Date().toISOString(),
        factories: result.map((f) => f.factoryName),
        headers: result[0]?.headers ?? [],
        totalFactories: result.length,
        totalProducts,
        data: result,
      };
    } catch (err) {
      log.warn(
        `  ↩️  تلاش ${attempt}/${CFG.retries} — ${slug}: ${err.message.slice(0, 60)}`,
      );
      if (attempt < CFG.retries) await sleep(CFG.retryDelay);
    }
  }

  return null;
}

// ─────────────────────────────────────────────────────────
//  ذخیره داده
// ─────────────────────────────────────────────────────────
function saveData(allResults) {
  if (!existsSync(CFG.outputDir)) mkdirSync(CFG.outputDir, { recursive: true });

  const ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);

  // ── فایل کامل JSON ─────────────────────────────────────
  const fullPath = join(CFG.outputDir, `all-prices-${ts}.json`);
  writeFileSync(fullPath, JSON.stringify(allResults, null, 2), "utf8");

  // ── فایل flat برای DB ──────────────────────────────────
  const flatRows = [];
  for (const p of allResults.pages) {
    if (!p?.data) continue;
    for (const factory of p.data) {
      for (const product of factory.products) {
        flatRows.push({
          slug: p.slug,
          category: p.category,
          url: p.url,
          factory: factory.factoryName,
          scrapedAt: p.scrapedAt,
          ...product,
        });
      }
    }
  }

  const flatPath = join(CFG.outputDir, `flat-prices-${ts}.json`);
  writeFileSync(flatPath, JSON.stringify(flatRows, null, 2), "utf8");

  // ── فایل خلاصه ─────────────────────────────────────────
  const summaryPath = join(CFG.outputDir, `summary-${ts}.json`);
  writeFileSync(
    summaryPath,
    JSON.stringify(
      {
        scrapedAt: new Date().toISOString(),
        totalPages: allResults.stats.totalPages,
        successPages: allResults.stats.successPages,
        failedPages: allResults.stats.failedPages,
        totalFactories: allResults.stats.totalFactories,
        totalProducts: allResults.stats.totalProducts,
        pages: allResults.pages.filter(Boolean).map((p) => ({
          slug: p.slug,
          category: p.category,
          factories: p.totalFactories,
          products: p.totalProducts,
        })),
      },
      null,
      2,
    ),
    "utf8",
  );

  return { fullPath, flatPath, summaryPath, totalRows: flatRows.length };
}

// ─────────────────────────────────────────────────────────
//  MAIN
// ─────────────────────────────────────────────────────────
async function main() {
  const startTime = Date.now();

  log.info("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  log.info("  آهن ملل اسکرپر — نسخه ۳.۱");
  log.info(`  ${SCRAPE_PAGES.length} صفحه در صف`);
  log.info("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  // ── راه‌اندازی مرورگر ──────────────────────────────────
  const browser = await chromium.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
    ],
  });

  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
    locale: "fa-IR",
    extraHTTPHeaders: {
      "Accept-Language": "fa-IR,fa;q=0.9,en;q=0.8",
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Cache-Control": "no-cache",
    },
  });

  const page = await context.newPage();

  // ── block منابع غیرضروری ──────────────────────────────
  await page.route(
    "**/*.{png,jpg,jpeg,gif,webp,svg,woff,woff2,ttf,mp4,mp3,pdf}",
    (r) => r.abort(),
  );
  await page.route("**/google-analytics**", (r) => r.abort());
  await page.route("**/googletagmanager**", (r) => r.abort());
  await page.route("**/facebook**", (r) => r.abort());
  await page.route("**/hotjar**", (r) => r.abort());
  await page.route("**/clarity**", (r) => r.abort());
  await page.route("**/adsbygoogle**", (r) => r.abort());
  await page.route("**/doubleclick**", (r) => r.abort());

  // ── حلقه اصلی ─────────────────────────────────────────
  const pages = [];
  let succeeded = 0,
    failed = 0;
  let totalFactories = 0,
    totalProducts = 0;

  for (let i = 0; i < SCRAPE_PAGES.length; i++) {
    const pageInfo = SCRAPE_PAGES[i];

    log.plain(
      `\n[${i + 1}/${SCRAPE_PAGES.length}] ${pageInfo.category} — ${pageInfo.slug}`,
    );
    log.plain(`         ${pageInfo.url}`);

    const result = await scrapePage(page, pageInfo);

    if (result) {
      succeeded++;
      totalFactories += result.totalFactories;
      totalProducts += result.totalProducts;
      pages.push(result);
      log.ok(
        `  ✅ کارخانه: ${result.totalFactories} | محصول: ${result.totalProducts}`,
      );
      const shownFactories = result.factories.slice(0, 3).join(" | ");
      const moreFactories =
        result.totalFactories > 3
          ? ` +${result.totalFactories - 3} مورد دیگر`
          : "";
      log.plain(`     🏭 ${shownFactories}${moreFactories}`);
      const cleanHeaders = result.headers.filter(
        (h) => !["ردیف", "نمودار", "نوسان"].includes(h),
      );
      log.plain(`     📋 ستون‌ها: ${cleanHeaders.join(" | ")}`);
    } else {
      failed++;
      pages.push(null);
      log.err(`  ❌ شکست خورد — ${pageInfo.slug}`);
    }

    if (i < SCRAPE_PAGES.length - 1) await randomDelay();
  }

  await browser.close();

  // ── ذخیره ─────────────────────────────────────────────
  const allResults = {
    stats: {
      scrapedAt: new Date().toISOString(),
      durationSec: Math.round((Date.now() - startTime) / 1000),
      totalPages: SCRAPE_PAGES.length,
      successPages: succeeded,
      failedPages: failed,
      totalFactories,
      totalProducts,
    },
    pages,
  };

  const saved = saveData(allResults);

  // ── گزارش نهایی ───────────────────────────────────────
  const dur = Math.round((Date.now() - startTime) / 1000);

  log.plain("\n" + "━".repeat(52));
  log.info("📊 گزارش نهایی");
  log.plain("━".repeat(52));
  log.ok(`  ✅ موفق:        ${succeeded} صفحه`);
  if (failed > 0) log.err(`  ❌ شکست:        ${failed} صفحه`);
  log.ok(`  🏭 کارخانه‌ها:   ${totalFactories}`);
  log.ok(`  📦 محصولات:     ${totalProducts}`);
  log.plain(`  ⏱  زمان:        ${Math.floor(dur / 60)}m ${dur % 60}s`);
  log.plain("━".repeat(52));
  log.info("💾 فایل‌های ذخیره شده:");
  log.plain(`  📄 کامل:    ${saved.fullPath}`);
  log.plain(`  📋 flat:    ${saved.flatPath}  (${saved.totalRows} ردیف)`);
  log.plain(`  📊 خلاصه:   ${saved.summaryPath}`);
  log.plain("━".repeat(52) + "\n");

  if (failed > 0) {
    log.err("\n⚠️  صفحات شکست‌خورده:");
    SCRAPE_PAGES.forEach((p, i) => {
      if (!pages[i]) log.err(`  - ${p.slug}  →  ${p.url}`);
    });
    log.plain("");
  }
}

main().catch((err) => {
  log.err("\n💥 خطای کشنده:", err.message);
  process.exit(1);
});
