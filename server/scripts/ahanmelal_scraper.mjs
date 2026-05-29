// ahanmelal_scraper.mjs
import axios from "axios";
import * as cheerio from "cheerio";
import fs from "fs";
import path from "path";

// ─── CONFIG ────────────────────────────────────────────
const BASE_URL = "https://ahanmelal.com";
const DELAY_MS = 1500;
const MAX_RETRIES = 3;
const PROGRESS_FILE = "progress.json";
const OUTPUT_DIR = "output";

// ─── WHITELIST: فقط این مسیرها بررسی می‌شوند ─────────
const WHITELIST_PATHS = [
  "/price/",
  "/قیمت/",
  "/rebar/",
  "/beam/",
  "/can/",
  "/pipe/",
  "/sheet/",
  "/profile/",
  "/corner/",
  "/stud/",
  "/ناودانی/",
  "/میلگرد/",
  "/تیرآهن/",
  "/ورق/",
  "/پروفیل/",
  "/نبشی/",
  "/لوله/",
  "/قوطی/",
  "/ستون/",
  "/صفحه-ستون/",
  "/price-list/",
  "/pricing/",
  "/محصولات/",
  "/girder/",
  "/channel/",
  "/flat/",
  "/rebar-price/",
  "/angel/",
  "/bolt/",
  "/nut/",
  "/mesh/",
  "/wire/",
  "/سیم/",
  "/مش/",
  "/پیچ/",
  "/مهره/",
  "/توری/",
];

// ─── BLACKLIST: این مسیرها حذف می‌شوند ────────────────
const BLACKLIST_PATHS = [
  "/blog/",
  "/mag/",
  "/article/",
  "/news/",
  "/about/",
  "/contact/",
  "/faq/",
  "/career/",
  "/login/",
  "/register/",
  "/cart/",
  "/checkout/",
  "/account/",
  "/wp-admin/",
  "/wp-content/",
  "/wp-includes/",
  "/feed/",
  "/comment/",
  "/tag/",
  "/author/",
  "/search/",
  "/page/",
  "/attachment/",
  ".pdf",
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".svg",
  ".mp4",
  ".zip",
  ".rar",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  "/encyclopedia/",
  "/دانشنامه/",
  "/مقاله/",
  "/اخبار/",
  "/وبلاگ/",
  "/درباره/",
  "/تماس/",
  "/سوالات/",
  "#",
  "javascript:",
  "mailto:",
  "tel:",
  "/weight/",
  "/وزن/",
  "/calculator/",
  "/ماشین-حساب/",
  "/table/",
  "/جدول-اشتال/",
  "/استاندارد/",
];

// ─── HEADER MAP: نگاشت هدرهای فارسی به انگلیسی ───────
const HEADER_MAP = {
  سایز: "size",
  اندازه: "size",
  ابعاد: "dimensions",
  قیمت: "price",
  "قیمت (ریال)": "price_rial",
  "قیمت (تومان)": "price_toman",
  "فی (ریال)": "price_rial",
  "فی (تومان)": "price_toman",
  فی: "price",
  "قیمت هر کیلو": "price_per_kg",
  "قیمت هر شاخه": "price_per_unit",
  "قیمت شاخه": "price_per_unit",
  "قیمت کیلویی": "price_per_kg",
  واحد: "unit",
  وزن: "weight",
  "وزن شاخه": "unit_weight",
  "وزن تقریبی": "approx_weight",
  طول: "length",
  ضخامت: "thickness",
  عرض: "width",
  ارتفاع: "height",
  استاندارد: "standard",
  کارخانه: "factory",
  تولیدکننده: "manufacturer",
  برند: "brand",
  "نام کالا": "product_name",
  "نام محصول": "product_name",
  محصول: "product_name",
  کالا: "product_name",
  شرح: "description",
  توضیحات: "description",
  "محل بارگیری": "loading_location",
  "محل تحویل": "delivery_location",
  بارگیری: "loading_location",
  انبار: "warehouse",
  تعداد: "quantity",
  موجودی: "stock",
  وضعیت: "status",
  نوسان: "fluctuation",
  تغییر: "change",
  تاریخ: "date",
  بروزرسانی: "updated_at",
  "آخرین بروزرسانی": "last_updated",
  حالت: "state",
  آنالیز: "analysis",
  گرید: "grade",
  رده: "grade",
};

// ─── UTILS ─────────────────────────────────────────────
const faToEn = (str) => {
  if (typeof str !== "string") return str;
  return str
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d).toString())
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d).toString());
};

const cleanPrice = (val) => {
  if (typeof val !== "string") return val;
  let cleaned = faToEn(val);
  cleaned = cleaned.replace(/,/g, "").replace(/\s+/g, " ").trim();
  // اگر فقط عدد باشد، برگردان
  const numMatch = cleaned.match(/[\d,]+/);
  if (numMatch) {
    return numMatch[0].replace(/,/g, "");
  }
  return cleaned;
};

const slugify = (str) => {
  return str
    .trim()
    .toLowerCase()
    .replace(/[\s\-\/\\]+/g, "_")
    .replace(/[^\w\u0600-\u06FF]/g, "")
    .substring(0, 50);
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

// ─── HTTP CLIENT ───────────────────────────────────────
const httpClient = axios.create({
  timeout: 30000,
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    Accept:
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "fa-IR,fa;q=0.9,en-US;q=0.8,en;q=0.7",
    "Accept-Encoding": "gzip, deflate, br",
    Connection: "keep-alive",
    "Cache-Control": "no-cache",
  },
  maxRedirects: 5,
});

async function fetchPage(url, retries = MAX_RETRIES) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const resp = await httpClient.get(url);
      return resp.data;
    } catch (err) {
      const status = err.response?.status;
      if (status === 404) {
        console.log(`  ⛔ 404 - صفحه وجود ندارد: ${url}`);
        return null;
      }
      if (status === 403) {
        const wait = DELAY_MS * attempt * 2;
        console.log(`  ⚠️ 403 - تلاش ${attempt}/${retries} - انتظار ${wait}ms`);
        await sleep(wait);
        continue;
      }
      if (attempt < retries) {
        const wait = DELAY_MS * attempt;
        console.log(
          `  ⚠️ خطا (${err.message}) - تلاش ${attempt}/${retries} - انتظار ${wait}ms`,
        );
        await sleep(wait);
      } else {
        console.log(`  ❌ خطای نهایی: ${err.message} - ${url}`);
        return null;
      }
    }
  }
  return null;
}

// ─── PROGRESS MANAGEMENT ──────────────────────────────
function loadProgress() {
  try {
    if (fs.existsSync(PROGRESS_FILE)) {
      const data = JSON.parse(fs.readFileSync(PROGRESS_FILE, "utf-8"));
      return {
        completed: new Set(data.completed || []),
        failed: new Set(data.failed || []),
        discovered: new Set(data.discovered || []),
        products: data.products || [],
        noTablePages: new Set(data.noTablePages || []),
      };
    }
  } catch (e) {
    console.log("⚠️ خطا در بارگذاری progress، شروع از ابتدا");
  }
  return {
    completed: new Set(),
    failed: new Set(),
    discovered: new Set(),
    products: [],
    noTablePages: new Set(),
  };
}

function saveProgress(state) {
  const data = {
    completed: [...state.completed],
    failed: [...state.failed],
    discovered: [...state.discovered],
    products: state.products,
    noTablePages: [...state.noTablePages],
    lastSaved: new Date().toISOString(),
  };
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(data, null, 2), "utf-8");
}

// ─── URL FILTERING ────────────────────────────────────
function isBlacklisted(url) {
  const lower = url.toLowerCase();
  return BLACKLIST_PATHS.some((bp) => lower.includes(bp));
}

function isWhitelisted(url) {
  const lower = url.toLowerCase();
  return WHITELIST_PATHS.some((wp) => lower.includes(wp));
}

function isProductPage(url) {
  if (isBlacklisted(url)) return false;

  const lower = url.toLowerCase();

  // باید حتماً در whitelist باشد
  if (isWhitelisted(url)) return true;

  // کلمات کلیدی قیمت در URL
  const priceKeywords = ["price", "قیمت", "gheymat", "nerkh", "نرخ"];
  if (priceKeywords.some((kw) => lower.includes(kw))) return true;

  return false;
}

function normalizeUrl(href, baseUrl) {
  try {
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("javascript:") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:")
    ) {
      return null;
    }
    const url = new URL(href, baseUrl);
    // فقط لینک‌های همین دامنه
    if (!url.hostname.includes("ahanmelal.com")) return null;
    // حذف hash و query
    url.hash = "";
    // حذف trailing slash تکراری
    let pathname = url.pathname.replace(/\/+$/, "") || "/";
    url.pathname = pathname;
    return url.toString();
  } catch {
    return null;
  }
}

// ─── PHASE 1: DISCOVER LINKS ─────────────────────────
async function discoverLinks(state) {
  console.log("\n" + "═".repeat(60));
  console.log("📡 فاز ۱: کشف لینک‌های محصولات");
  console.log("═".repeat(60));

  // Seed URLs - صفحات اصلی دسته‌بندی
  const seedUrls = [
    `${BASE_URL}/`,
    `${BASE_URL}/price/`,
    `${BASE_URL}/sitemap.xml`,
  ];

  // اول صفحات seed رو بررسی کن
  const toVisit = new Set(seedUrls);
  const visited = new Set();

  for (const url of toVisit) {
    if (visited.has(url)) continue;
    visited.add(url);

    console.log(`\n🔍 بررسی: ${url}`);
    await sleep(DELAY_MS);

    const html = await fetchPage(url);
    if (!html) continue;

    // اگر sitemap هست
    if (
      (url.includes("sitemap") && html.includes("<urlset")) ||
      html.includes("<sitemapindex")
    ) {
      const sitemapUrls = extractSitemapUrls(html);
      console.log(`  📋 ${sitemapUrls.length} لینک از sitemap`);
      for (const su of sitemapUrls) {
        if (su.includes("sitemap") && su.endsWith(".xml")) {
          // sitemap تودرتو
          if (!visited.has(su)) {
            toVisit.add(su);
          }
        } else if (isProductPage(su) && !isBlacklisted(su)) {
          state.discovered.add(su);
        }
      }
      continue;
    }

    // استخراج لینک‌ها از HTML
    const $ = cheerio.load(html);
    $("a[href]").each((_, el) => {
      const href = $(el).attr("href");
      const normalized = normalizeUrl(href, url);
      if (!normalized) return;

      if (isProductPage(normalized)) {
        state.discovered.add(normalized);
      }

      // اگر لینک به یک صفحه دسته‌بندی اصلی اشاره می‌کنه، اون رو هم بررسی کن
      if (
        isWhitelisted(normalized) &&
        !visited.has(normalized) &&
        !isBlacklisted(normalized)
      ) {
        toVisit.add(normalized);
      }
    });

    // ذخیره تدریجی
    saveProgress(state);
  }

  // حذف صفحاتی که قبلاً پردازش شدن
  for (const url of state.completed) {
    state.discovered.delete(url);
  }
  for (const url of state.noTablePages) {
    state.discovered.delete(url);
  }

  console.log(`\n✅ مجموع صفحات کشف شده: ${state.discovered.size}`);
  saveProgress(state);
}

function extractSitemapUrls(xml) {
  const urls = [];
  // <loc>...</loc>
  const locRegex = /<loc>\s*(.*?)\s*<\/loc>/gi;
  let match;
  while ((match = locRegex.exec(xml)) !== null) {
    const url = match[1].trim();
    if (url) urls.push(url);
  }
  return urls;
}

// ─── PHASE 2: EXTRACT PRODUCTS ────────────────────────
async function extractAllProducts(state) {
  console.log("\n" + "═".repeat(60));
  console.log("📦 فاز ۲: استخراج اطلاعات محصولات");
  console.log("═".repeat(60));

  const pending = [...state.discovered].filter(
    (url) =>
      !state.completed.has(url) &&
      !state.failed.has(url) &&
      !state.noTablePages.has(url),
  );

  console.log(`📋 صفحات باقی‌مانده: ${pending.length}`);

  let processedCount = 0;

  for (const url of pending) {
    processedCount++;
    console.log(`\n[${processedCount}/${pending.length}] 🔄 ${url}`);

    await sleep(DELAY_MS);
    const html = await fetchPage(url);

    if (!html) {
      state.failed.add(url);
      saveProgress(state);
      continue;
    }

    const products = extractProductsFromHtml(html, url);

    if (products.length === 0) {
      console.log(`  ○ محصولی پیدا نشد`);
      state.noTablePages.add(url);
    } else {
      console.log(`  ✅ ${products.length} محصول استخراج شد`);
      state.products.push(...products);
      state.completed.add(url);
    }

    // ذخیره هر ۵ صفحه
    if (processedCount % 5 === 0) {
      saveProgress(state);
      console.log(`  💾 ذخیره شد (${state.products.length} محصول تا الان)`);
    }
  }

  saveProgress(state);
}

function extractProductsFromHtml(html, pageUrl) {
  const $ = cheerio.load(html);
  const products = [];

  // عنوان صفحه
  let pageTitle = $("h1").first().text().trim() || $("title").text().trim();
  pageTitle = faToEn(pageTitle);

  // دسته‌بندی از URL
  const category = extractCategoryFromUrl(pageUrl);

  // ─── روش ۱: جداول HTML ───
  const tables = $("table");
  if (tables.length > 0) {
    tables.each((tableIdx, table) => {
      const $table = $(table);
      const rows = $table.find("tr");
      if (rows.length < 2) return; // حداقل هدر + یک ردیف

      // استخراج هدرها
      const headers = [];
      const headerRow = rows.first();
      headerRow.find("th, td").each((_, cell) => {
        let headerText = $(cell).text().trim();
        headerText = faToEn(headerText);
        headers.push(headerText);
      });

      if (headers.length === 0) return;

      // نگاشت هدرها
      const mappedHeaders = headers.map((h) => {
        const lower = h.trim();
        // جستجو در HEADER_MAP
        for (const [fa, en] of Object.entries(HEADER_MAP)) {
          if (lower.includes(fa) || lower === fa) return en;
        }
        // اگر پیدا نشد، slugify کن
        return slugify(lower) || `col_${headers.indexOf(h)}`;
      });

      // استخراج ردیف‌ها
      rows.slice(1).each((rowIdx, row) => {
        const cells = $(row).find("td, th");
        if (cells.length === 0) return;

        const rowData = {
          source_url: pageUrl,
          page_title: pageTitle,
          category: category,
          table_index: tableIdx,
          row_index: rowIdx,
        };

        let hasPrice = false;
        let hasSize = false;

        cells.each((cellIdx, cell) => {
          if (cellIdx >= mappedHeaders.length) return;
          const key = mappedHeaders[cellIdx];
          let value = $(cell).text().trim();
          value = faToEn(value);

          // پاکسازی قیمت
          if (
            key.includes("price") ||
            key.includes("قیمت") ||
            key.includes("فی")
          ) {
            value = cleanPrice(value);
            if (value && value !== "0" && value !== "-" && value !== "")
              hasPrice = true;
          }

          if (key === "size" || key.includes("سایز")) {
            if (value && value !== "-" && value !== "") hasSize = true;
          }

          rowData[key] = value;
        });

        // فقط ردیف‌هایی که حداقل قیمت یا سایز دارند
        if (hasPrice || hasSize) {
          products.push(rowData);
        }
      });
    });
  }

  // ─── روش ۲: ساختارهای div-based (اگر جدول نبود) ───
  if (products.length === 0) {
    // بررسی ساختارهای رایج div-based قیمت
    const priceCards = $(
      ".product-price, .price-row, .price-item, .price-card, " +
        '[class*="price"], [class*="product-row"], [class*="product-item"], ' +
        ".woocommerce-Price-amount, .elementor-price-table",
    );

    if (priceCards.length > 0) {
      priceCards.each((idx, card) => {
        const $card = $(card);
        const text = $card.text().trim();
        if (!text) return;

        // تلاش برای استخراج نام و قیمت
        const nameEl = $card
          .find(
            '.product-name, .title, h3, h4, [class*="name"], [class*="title"]',
          )
          .first();
        const priceEl = $card
          .find('.price, .amount, [class*="price"], [class*="amount"]')
          .first();

        const name = faToEn(nameEl.text().trim() || "");
        const price = cleanPrice(priceEl.text().trim() || text);

        if (name || price) {
          products.push({
            source_url: pageUrl,
            page_title: pageTitle,
            category: category,
            row_index: idx,
            product_name: name,
            price: price,
          });
        }
      });
    }
  }

  // ─── روش ۳: لیست‌های dl/dt/dd ───
  if (products.length === 0) {
    const dlLists = $("dl");
    dlLists.each((dlIdx, dl) => {
      const $dl = $(dl);
      const dts = $dl.find("dt");
      const dds = $dl.find("dd");

      if (dts.length > 0 && dts.length === dds.length) {
        const rowData = {
          source_url: pageUrl,
          page_title: pageTitle,
          category: category,
          row_index: dlIdx,
        };

        let hasUsefulData = false;
        dts.each((i, dt) => {
          const key = faToEn($(dt).text().trim());
          const value = faToEn($(dds[i]).text().trim());
          const mappedKey =
            Object.entries(HEADER_MAP).find(([fa]) => key.includes(fa))?.[1] ||
            slugify(key);
          rowData[mappedKey] = value;
          if (value && value !== "-") hasUsefulData = true;
        });

        if (hasUsefulData) products.push(rowData);
      }
    });
  }

  return products;
}

function extractCategoryFromUrl(url) {
  try {
    const pathname = new URL(url).pathname;
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length > 0) {
      // اولین بخش مسیر معمولاً دسته‌بندی است
      return decodeURIComponent(parts[0]);
    }
  } catch {}
  return "unknown";
}

// ─── SAVE RESULTS ─────────────────────────────────────
function saveResults(products) {
  ensureDir(OUTPUT_DIR);

  // ذخیره JSON کلی
  const jsonPath = path.join(OUTPUT_DIR, "all_products.json");
  fs.writeFileSync(jsonPath, JSON.stringify(products, null, 2), "utf-8");
  console.log(`📁 JSON ذخیره شد: ${jsonPath} (${products.length} محصول)`);

  // ذخیره CSV
  if (products.length > 0) {
    const allKeys = new Set();
    products.forEach((p) => Object.keys(p).forEach((k) => allKeys.add(k)));
    const headers = [...allKeys];

    const csvLines = [headers.join(",")];
    for (const product of products) {
      const row = headers.map((h) => {
        const val = (product[h] ?? "").toString().replace(/"/g, '""');
        return `"${val}"`;
      });
      csvLines.push(row.join(","));
    }

    const csvPath = path.join(OUTPUT_DIR, "all_products.csv");
    fs.writeFileSync(csvPath, "\uFEFF" + csvLines.join("\n"), "utf-8");
    console.log(`📁 CSV ذخیره شد: ${csvPath}`);
  }

  // ذخیره JSON جداگانه برای هر دسته
  const categories = {};
  for (const product of products) {
    const cat = product.category || "unknown";
    if (!categories[cat]) categories[cat] = [];
    categories[cat].push(product);
  }

  for (const [cat, items] of Object.entries(categories)) {
    const safeName = slugify(cat) || "unknown";
    const catPath = path.join(OUTPUT_DIR, `${safeName}.json`);
    fs.writeFileSync(catPath, JSON.stringify(items, null, 2), "utf-8");
    console.log(`  📂 ${safeName}.json (${items.length} محصول)`);
  }
}

// ─── MAIN ─────────────────────────────────────────────
async function main() {
  console.log("🚀 شروع اسکریپت استخراج اطلاعات آهن‌ملل");
  console.log(`📅 ${new Date().toLocaleString("fa-IR")}`);
  console.log("═".repeat(60));

  const state = loadProgress();

  console.log(`📊 وضعیت قبلی:`);
  console.log(`  - صفحات کشف شده: ${state.discovered.size}`);
  console.log(`  - صفحات پردازش شده: ${state.completed.size}`);
  console.log(`  - صفحات بدون جدول: ${state.noTablePages.size}`);
  console.log(`  - صفحات ناموفق: ${state.failed.size}`);
  console.log(`  - محصولات استخراج شده: ${state.products.length}`);

  // فاز ۱: کشف لینک‌ها (فقط اگر لینک کشف‌شده کمی داریم)
  const pendingCount = [...state.discovered].filter(
    (u) =>
      !state.completed.has(u) &&
      !state.failed.has(u) &&
      !state.noTablePages.has(u),
  ).length;

  if (state.discovered.size === 0 || pendingCount === 0) {
    // اگر هیچ لینکی نداریم یا همه پردازش شدن، دوباره کشف کن
    await discoverLinks(state);
  } else {
    console.log(`\n⏩ از فاز کشف رد می‌شویم (${pendingCount} صفحه باقی‌مانده)`);
  }

  // فاز ۲: استخراج محصولات
  await extractAllProducts(state);

  // ذخیره نتایج نهایی
  if (state.products.length > 0) {
    console.log("\n" + "═".repeat(60));
    console.log("💾 ذخیره نتایج نهایی");
    console.log("═".repeat(60));
    saveResults(state.products);
  }

  // گزارش نهایی
  console.log("\n" + "═".repeat(60));
  console.log("📊 گزارش نهایی");
  console.log("═".repeat(60));
  console.log(`  ✅ صفحات پردازش شده: ${state.completed.size}`);
  console.log(`  ○ صفحات بدون جدول: ${state.noTablePages.size}`);
  console.log(`  ❌ صفحات ناموفق: ${state.failed.size}`);
  console.log(`  📦 مجموع محصولات: ${state.products.length}`);
  console.log("═".repeat(60));
  console.log("🏁 پایان");
}

main().catch((err) => {
  console.error("💥 خطای غیرمنتظره:", err);
  process.exit(1);
});
