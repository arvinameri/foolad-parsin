// server/utils/scraper.js
import { chromium } from "playwright";
import cron from "node-cron";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Product from "../models/Product.js";
import Category from "../models/Category.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─────────────────────────────────────────────────────────────────────────────
// تمام 86 صفحه — slug ها دقیقاً با seedCategories.js مچ هستن
// ─────────────────────────────────────────────────────────────────────────────
const SCRAPE_PAGES = [
  // ──── میلگرد سایزی ────
  { categorySlug: "rebar-8", url: "https://ahanmelal.com/rebar/rebar-8-price" },
  {
    categorySlug: "rebar-10",
    url: "https://ahanmelal.com/rebar/rebar-10-price",
  },
  {
    categorySlug: "rebar-12",
    url: "https://ahanmelal.com/rebar/rebar-12-price",
  },
  {
    categorySlug: "rebar-14",
    url: "https://ahanmelal.com/rebar/rebar-14-price",
  },
  {
    categorySlug: "rebar-16",
    url: "https://ahanmelal.com/rebar/rebar-16-price",
  },
  {
    categorySlug: "rebar-18",
    url: "https://ahanmelal.com/rebar/rebar-18-price",
  },
  {
    categorySlug: "rebar-20",
    url: "https://ahanmelal.com/rebar/rebar-20-price",
  },
  {
    categorySlug: "rebar-22",
    url: "https://ahanmelal.com/rebar/rebar-22-price",
  },
  {
    categorySlug: "rebar-25",
    url: "https://ahanmelal.com/rebar/rebar-25-price",
  },
  {
    categorySlug: "rebar-28",
    url: "https://ahanmelal.com/rebar/rebar-28-price",
  },
  {
    categorySlug: "rebar-32",
    url: "https://ahanmelal.com/rebar/rebar-32-price",
  },
  // ──── میلگرد انواع ────
  {
    categorySlug: "plain-rebar",
    url: "https://ahanmelal.com/rebar/plain-rebar-price",
  },
  {
    categorySlug: "coil-rebar",
    url: "https://ahanmelal.com/rebar/coiled-rebar-price",
  },
  {
    categorySlug: "khamut",
    url: "https://ahanmelal.com/rebar/stirrup-rebar-price",
  },
  {
    categorySlug: "trans-rebar",
    url: "https://ahanmelal.com/rebar/trans-rebar-price",
  },
  {
    categorySlug: "alloy-rebar",
    url: "https://ahanmelal.com/rebar/alloy-rebar-price",
  },
  {
    categorySlug: "ladder-rebar",
    url: "https://ahanmelal.com/rebar/ladder-rebar-price",
  },
  // ──── تیرآهن سایزی ────
  { categorySlug: "beam-12", url: "https://ahanmelal.com/beam/beam-12-price" },
  { categorySlug: "beam-14", url: "https://ahanmelal.com/beam/beam-14-price" },
  { categorySlug: "beam-16", url: "https://ahanmelal.com/beam/beam-16-price" },
  { categorySlug: "beam-18", url: "https://ahanmelal.com/beam/beam-18-price" },
  { categorySlug: "beam-20", url: "https://ahanmelal.com/beam/beam-20-price" },
  { categorySlug: "beam-22", url: "https://ahanmelal.com/beam/beam-22-price" },
  { categorySlug: "beam-24", url: "https://ahanmelal.com/beam/beam-24-price" },
  { categorySlug: "beam-27", url: "https://ahanmelal.com/beam/beam-27-price" },
  { categorySlug: "beam-30", url: "https://ahanmelal.com/beam/beam-30-price" },
  // ──── تیرآهن انواع ────
  { categorySlug: "hash-beam", url: "https://ahanmelal.com/beam/h-beam-price" },
  {
    categorySlug: "honeycomb-beam",
    url: "https://ahanmelal.com/beam/honeycomb-beam-price",
  },
  // ──── ورق ────
  {
    categorySlug: "black-sheet",
    url: "https://ahanmelal.com/steel-sheet/steel-black-sheet-price",
  },
  {
    categorySlug: "galvanized-sheet",
    url: "https://ahanmelal.com/steel-sheet/galvanized-sheet-price",
  },
  {
    categorySlug: "acid-washed-sheet",
    url: "https://ahanmelal.com/steel-sheet/acid-wash-steel-sheet-price",
  },
  {
    categorySlug: "checkered-sheet",
    url: "https://ahanmelal.com/steel-sheet/steel-corrugated-sheet-price",
  },
  {
    categorySlug: "oiled-sheet",
    url: "https://ahanmelal.com/steel-sheet/steel-oil-sheet-price",
  },
  {
    categorySlug: "colored-sheet",
    url: "https://ahanmelal.com/steel-sheet/steel-color-coated-sheet-price",
  },
  {
    categorySlug: "aluminum-sheet",
    url: "https://ahanmelal.com/steel-sheet/aluminum-sheet-price",
  },
  {
    categorySlug: "stainless-steel-sheet",
    url: "https://ahanmelal.com/steel-sheet/stainless-steel-sheet-price",
  },
  // ──── لوله ────
  {
    categorySlug: "furniture-pipe",
    url: "https://ahanmelal.com/metal-pipe/stainless-steel-furniture-pipe-price",
  },
  {
    categorySlug: "well-pipe",
    url: "https://ahanmelal.com/metal-pipe/well-casing-pipe-price",
  },
  {
    categorySlug: "seamless-pipe",
    url: "https://ahanmelal.com/metal-pipe/manisman-pipe-price",
  },
  {
    categorySlug: "galvanized-pipe",
    url: "https://ahanmelal.com/metal-pipe/galvanized-pipe-price",
  },
  {
    categorySlug: "scaffolding-pipe",
    url: "https://ahanmelal.com/metal-pipe/scaffolding-pipe-price",
  },
  {
    categorySlug: "industrial-pipe",
    url: "https://ahanmelal.com/metal-pipe/industrial-pipe-price",
  },
  {
    categorySlug: "gas-pipe",
    url: "https://ahanmelal.com/metal-pipe/steel-gas-pipe-price",
  },
  // ──── پروفیل ────
  {
    categorySlug: "industrial-profile",
    url: "https://ahanmelal.com/steel-profile-square-tube/industrial-square-tube-price",
  },
  {
    categorySlug: "furniture-profile",
    url: "https://ahanmelal.com/steel-profile-square-tube/furniture-square-tube-price",
  },
  {
    categorySlug: "galvanized-profile",
    url: "https://ahanmelal.com/steel-profile-square-tube/galvanized-square-tube-price",
  },
  {
    categorySlug: "column-profile",
    url: "https://ahanmelal.com/steel-profile-square-tube/column-box-square-tube-price",
  },
  {
    categorySlug: "z-profile",
    url: "https://ahanmelal.com/steel-profile-square-tube/z-purlin-price",
  },
  {
    categorySlug: "c-profile",
    url: "https://ahanmelal.com/steel-profile-square-tube/c-purlin-price",
  },
  {
    categorySlug: "gutter-profile",
    url: "https://ahanmelal.com/steel-profile-square-tube/flashing-profile-price",
  },
  {
    categorySlug: "door-window-profile",
    url: "https://ahanmelal.com/steel-profile-square-tube/door-widow-profile-price",
  },
  // ──── نبشی و ناودانی ────
  {
    categorySlug: "angle",
    url: "https://ahanmelal.com/steel-t-bars-studs-angles/steel-angle-price",
  },
  {
    categorySlug: "t-bar",
    url: "https://ahanmelal.com/steel-t-bars-studs-angles/steel-t-bar-price",
  },
  {
    categorySlug: "channel",
    url: "https://ahanmelal.com/steel-t-bars-studs-angles/steel-stud-price",
  },
  // ──── محصولات مفتولی ────
  {
    categorySlug: "wire-mesh",
    url: "https://ahanmelal.com/steel-wire-products/steel-wire-mesh-price",
  },
  {
    categorySlug: "fence-post",
    url: "https://ahanmelal.com/steel-wire-products/steel-fence-post-price",
  },
  {
    categorySlug: "truss",
    url: "https://ahanmelal.com/steel-wire-products/steel-zig-zag-rebar-price",
  },
  {
    categorySlug: "barbed-wire",
    url: "https://ahanmelal.com/steel-wire-products/barbed-wire-price",
  },
  // ──── شمش و مواد اولیه ────
  {
    categorySlug: "steel-ingot",
    url: "https://ahanmelal.com/steel-ingots/steel-ingot-price",
  },
  {
    categorySlug: "alloy-ingot",
    url: "https://ahanmelal.com/steel-ingots/alloy-ingot-price",
  },
  {
    categorySlug: "sponge-iron",
    url: "https://ahanmelal.com/steel-basic-materials/sponge-iron-price",
  },
  {
    categorySlug: "ferro-alloy",
    url: "https://ahanmelal.com/steel-basic-materials/ferro-alloy-price",
  },
  // ──── استاد بولت ────
  {
    categorySlug: "stud-bolt-product",
    url: "https://ahanmelal.com/bolt-nut/stud-bolt-price",
  },
  {
    categorySlug: "hex-bolt",
    url: "https://ahanmelal.com/bolt-nut/hex-bolt-price",
  },
  { categorySlug: "nut", url: "https://ahanmelal.com/bolt-nut/nut-price" },
  {
    categorySlug: "washer",
    url: "https://ahanmelal.com/bolt-nut/washer-price",
  },
  // ──── اتصالات ────
  {
    categorySlug: "flange",
    url: "https://ahanmelal.com/pipe-fittings/flange-price",
  },
  {
    categorySlug: "elbow",
    url: "https://ahanmelal.com/pipe-fittings/elbow-price",
  },
  { categorySlug: "tee", url: "https://ahanmelal.com/pipe-fittings/tee-price" },
  {
    categorySlug: "reducer",
    url: "https://ahanmelal.com/pipe-fittings/reducer-price",
  },
  { categorySlug: "cap", url: "https://ahanmelal.com/pipe-fittings/cap-price" },
  {
    categorySlug: "valve",
    url: "https://ahanmelal.com/pipe-fittings/valve-price",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// مپ json_slug → categorySlug برای import فایل‌های JSON
// ─────────────────────────────────────────────────────────────────────────────
const JSON_SLUG_TO_CATEGORY = {};
SCRAPE_PAGES.forEach(({ categorySlug }) => {
  const withUnderscore = `size_${categorySlug.replace(/-/g, "_")}`;
  const withDash = `size_${categorySlug}`;
  JSON_SLUG_TO_CATEGORY[withUnderscore] = categorySlug;
  JSON_SLUG_TO_CATEGORY[withDash] = categorySlug;
});

// ─────────────────────────────────────────────────────────────────────────────
// تبدیل اعداد فارسی/عربی به انگلیسی
// ─────────────────────────────────────────────────────────────────────────────
const toEnDigits = (str) => {
  if (!str) return "";
  return str
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d).toString())
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d).toString());
};

// ─────────────────────────────────────────────────────────────────────────────
// استخراج قیمت از متن
// ─────────────────────────────────────────────────────────────────────────────
const parsePrice = (text) => {
  if (!text) return { price: 0, isContact: true };
  const txt = text.trim();

  if (
    txt.includes("تماس") ||
    txt.includes("عدم") ||
    txt === "-" ||
    txt === ""
  ) {
    return { price: 0, isContact: true };
  }

  const cleaned = toEnDigits(txt).replace(/[,،\s]/g, "");
  const n = Number(cleaned);
  if (!isNaN(n) && n > 1000) return { price: n, isContact: false };

  return { price: 0, isContact: true };
};

// ─────────────────────────────────────────────────────────────────────────────
// اسکرپ یک صفحه با Playwright
// ─────────────────────────────────────────────────────────────────────────────
const scrapePage = async (page, url) => {
  console.log(`  🌐 ${url}`);

  await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });

  // اسکرول برای لود lazy content
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(2000);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1000);

  // صبر برای جداول
  await page
    .waitForSelector(".box-table-price", { timeout: 20_000 })
    .catch(() => console.warn(`  ⚠️  جدولی یافت نشد: ${url}`));

  const tables = await page.$$eval(".box-table-price", (containers) => {
    const toEn = (str) => {
      if (!str) return "";
      return str
        .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d).toString())
        .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d).toString());
    };

    const extractPrice = (cell) => {
      if (!cell) return { price: 0, isContact: true };
      const txt = cell.textContent?.trim() || "";

      if (
        txt.includes("تماس") ||
        txt.includes("عدم") ||
        txt === "-" ||
        txt === ""
      ) {
        return { price: 0, isContact: true };
      }

      // data-price2 روی div
      const dp2 = cell.getAttribute("data-price2");
      if (dp2) {
        const n = Number(toEn(dp2).replace(/[,،\s]/g, ""));
        if (!isNaN(n) && n > 1000) return { price: n, isContact: false };
      }

      // data-price2 روی span داخل div
      const spanEl = cell.querySelector("[data-price2]");
      if (spanEl) {
        const n = Number(
          toEn(spanEl.getAttribute("data-price2")).replace(/[,،\s]/g, ""),
        );
        if (!isNaN(n) && n > 1000) return { price: n, isContact: false };
      }

      // data-price روی div
      const dp = cell.getAttribute("data-price");
      if (dp) {
        const n = Number(toEn(dp).replace(/[,،\s]/g, ""));
        if (!isNaN(n) && n > 1000) return { price: n, isContact: false };
      }

      // textContent
      const n = Number(toEn(txt).replace(/[,،\s]/g, ""));
      if (!isNaN(n) && n > 1000) return { price: n, isContact: false };

      return { price: 0, isContact: true };
    };

    return containers.map((container) => {
      const factoryName =
        container.querySelector("h2.factorytitle")?.textContent?.trim() ||
        "نامشخص";

      const updateSpans = container.querySelectorAll(".grayupdate span");
      const lastUpdate = updateSpans[0]?.textContent?.trim() || null;

      const headerEls = container.querySelectorAll(".tr.gridHeader .th");
      const headers = [...headerEls].map((th) => th.textContent.trim());

      // تشخیص هوشمند ستون‌ها
      const col = {};
      headers.forEach((h, i) => {
        const lh = h;
        if (
          (lh.includes("نوع") ||
            lh.includes("میلگرد") ||
            lh.includes("محصول") ||
            lh.includes("تیرآهن") ||
            lh.includes("ورق") ||
            lh.includes("لوله") ||
            lh.includes("پروفیل") ||
            lh.includes("قوطی") ||
            lh.includes("نبشی") ||
            lh.includes("ناودانی") ||
            lh.includes("سپری") ||
            lh.includes("توری") ||
            lh.includes("شمش") ||
            lh.includes("پیچ") ||
            lh.includes("مهره") ||
            lh.includes("واشر") ||
            lh.includes("فلنج") ||
            lh.includes("شیر") ||
            lh.includes("اتصال")) &&
          col.name == null
        )
          col.name = i;

        if (lh.includes("آنالیز")) col.analyze = i;
        if (lh.includes("حالت")) col.state = i;
        if (lh === "نوع" && col.type == null) col.type = i;
        if (lh.includes("واحد")) col.unit = i;
        if (lh.includes("سایز") || lh.includes("ضخامت")) col.size = i;
        if (lh.includes("وزن")) col.weight = i;
        if (lh.includes("ابعاد")) col.dimensions = i;
        if (lh.includes("بروز") || lh.includes("روز رسانی")) col.date = i;
        if (lh.includes("نوسان")) col.trend = i;
        if (lh.includes("بارگیری") || lh.includes("محل")) col.loading = i;
        if (lh.includes("قیمت")) col.price = i;
        if (lh.includes("طول")) col.length = i;
        if (lh.includes("استاندارد") || lh.includes("گرید")) col.standard = i;
        if (lh.includes("رده") || lh.includes("فشار")) col.pressure_class = i;
      });

      // فال‌بک برای ستون‌هایی که پیدا نشدن
      if (col.name == null) col.name = 1;
      if (col.unit == null)
        col.unit = headers.indexOf(headers.find((h) => h.includes("واحد")));
      if (col.unit === -1) col.unit = null;
      if (col.date == null)
        col.date = headers.length > 3 ? headers.length - 3 : null;
      if (col.trend == null)
        col.trend = headers.length > 2 ? headers.length - 2 : null;
      if (col.price == null)
        col.price = headers.length > 0 ? headers.length - 1 : null;

      const rows = [];
      container.querySelectorAll(".tr.trbody").forEach((tr) => {
        const cells = tr.querySelectorAll(".td");
        if (cells.length < 3) return;

        // تشخیص ترند
        let trend = "unchanged";
        if (col.trend != null && cells[col.trend]) {
          const trendCell = cells[col.trend];
          const trendCls = trendCell.className || "";
          const trendTxt = trendCell.textContent?.trim() || "";
          if (trendCls.includes("greencolor") || trendTxt.includes("کاهش"))
            trend = "down";
          else if (trendCls.includes("redcolor") || trendTxt.includes("افزایش"))
            trend = "up";
        }

        const { price, isContact } =
          col.price != null
            ? extractPrice(cells[col.price])
            : { price: 0, isContact: true };

        // وزن
        let weight = null;
        if (col.weight != null && cells[col.weight]) {
          const wTxt = cells[col.weight]?.textContent?.trim();
          const wNum = Number(toEn(wTxt).replace(/[,،\s]/g, ""));
          if (!isNaN(wNum) && wNum > 0) weight = wNum;
        }

        rows.push({
          productName: cells[col.name]?.textContent?.trim() || "",
          analyze:
            col.analyze != null
              ? cells[col.analyze]?.textContent?.trim()
              : null,
          state:
            col.state != null ? cells[col.state]?.textContent?.trim() : null,
          type: col.type != null ? cells[col.type]?.textContent?.trim() : null,
          unit:
            col.unit != null
              ? cells[col.unit]?.textContent?.trim() || "کیلوگرم"
              : "کیلوگرم",
          size: col.size != null ? cells[col.size]?.textContent?.trim() : null,
          weight,
          dimensions:
            col.dimensions != null
              ? cells[col.dimensions]?.textContent?.trim()
              : null,
          loading_place:
            col.loading != null
              ? cells[col.loading]?.textContent?.trim()
              : null,
          length:
            col.length != null ? cells[col.length]?.textContent?.trim() : null,
          standard:
            col.standard != null
              ? cells[col.standard]?.textContent?.trim()
              : null,
          pressure_class:
            col.pressure_class != null
              ? cells[col.pressure_class]?.textContent?.trim()
              : null,
          updateDate:
            col.date != null ? cells[col.date]?.textContent?.trim() : null,
          trend,
          isContact,
          scrapedPrice: price,
          rawHeaders: headers,
          rawValues: [...cells].map((c) => c.textContent?.trim() || ""),
        });
      });

      return { factoryName, lastUpdate, headers, rows };
    });
  });

  return tables;
};

// ─────────────────────────────────────────────────────────────────────────────
// ذخیره در MongoDB — مشترک بین اسکرپ زنده و import از JSON
// ─────────────────────────────────────────────────────────────────────────────
const saveToDatabase = async (categorySlug, tablesData) => {
  // جستجو با slug مستقیم یا از طریق json_slugs
  let category = await Category.findOne({ slug: categorySlug });
  if (!category) {
    const jsonSlug = `size_${categorySlug.replace(/-/g, "_")}`;
    category = await Category.findOne({ json_slugs: jsonSlug });
  }
  if (!category) {
    const jsonSlug = `size_${categorySlug}`;
    category = await Category.findOne({ json_slugs: jsonSlug });
  }
  if (!category) {
    console.warn(`  ⚠️  دسته‌بندی یافت نشد: ${categorySlug}`);
    return { saved: 0, updated: 0 };
  }

  let saved = 0,
    updated = 0;

  for (const table of tablesData) {
    const { factoryName, headers, rows } = table;
    if (!rows || !rows.length) continue;

    for (const row of rows) {
      if (!row.productName || row.productName.length < 2) continue;

      const filter = {
        category: category._id,
        factory: factoryName,
        name: row.productName,
      };

      const existing = await Product.findOne(filter);
      const oldPrice = existing?.scraped_price || 0;

      // محاسبه ترند بر اساس قیمت قبلی
      let trend = "unchanged";
      if (!row.isContact && row.scrapedPrice > 0 && oldPrice > 0) {
        if (row.scrapedPrice > oldPrice) trend = "up";
        else if (row.scrapedPrice < oldPrice) trend = "down";
      }
      // اگر ترند از اسکرپ اومده، اولویت داره
      if (row.trend && row.trend !== "unchanged") trend = row.trend;

      const updateData = {
        name: row.productName,
        description: `قیمت ${row.productName} از ${factoryName}`,
        category: category._id,
        factory: factoryName,
        analyze: row.analyze || null,
        state: row.state || null,
        unit: row.unit || "کیلوگرم",
        size: row.size || null,
        weight: row.weight || null,
        dimensions: row.dimensions || null,
        loading_place: row.loading_place || null,
        length: row.length || null,
        standard: row.standard || null,
        pressure_class: row.pressure_class || null,
        status: "published",
        is_contact_price: row.isContact,
        last_scraped_at: new Date(),
        trend,
      };

      // ذخیره ستون‌های داینامیک
      if (row.rawHeaders && row.rawValues) {
        const dynamicColumns = {};
        row.rawHeaders.forEach((header, idx) => {
          if (idx < row.rawValues.length) {
            dynamicColumns[header] = row.rawValues[idx];
          }
        });
        updateData.dynamic_columns = dynamicColumns;
      }

      if (existing) {
        // ذخیره تاریخچه قیمت قبل از آپدیت
        const priceHistoryEntry = {
          price: row.scrapedPrice,
          date: new Date(),
        };

        await Product.updateOne(filter, {
          $set: { ...updateData, scraped_price: row.scrapedPrice },
          $push: {
            price_history: {
              $each: [priceHistoryEntry],
              $slice: -90, // نگه‌داشتن 90 رکورد آخر
            },
          },
        });
        updated++;
      } else {
        const slugStr =
          `${categorySlug}-${factoryName}-${row.size || "x"}-${Date.now()}`
            .toLowerCase()
            .replace(/[^a-z0-9-]/g, "-")
            .replace(/-+/g, "-")
            .slice(0, 100);

        await Product.create({
          ...updateData,
          scraped_price: row.scrapedPrice,
          slug: slugStr,
          price_history: [{ price: row.scrapedPrice, date: new Date() }],
        });
        saved++;
      }
    }
  }

  // آپدیت تعداد محصولات دسته‌بندی
  const count = await Product.countDocuments({ category: category._id });
  await Category.updateOne({ _id: category._id }, { productCount: count });

  return { saved, updated };
};

// ─────────────────────────────────────────────────────────────────────────────
// Import فایل‌های JSON از پوشه scraped-json
// ─────────────────────────────────────────────────────────────────────────────
export const importFromJsonFiles = async () => {
  const jsonDir = path.join(__dirname, "..", "..", "scraped-json");

  if (!fs.existsSync(jsonDir)) {
    console.log("📁 پوشه scraped-json یافت نشد. ایجاد می‌شود...");
    fs.mkdirSync(jsonDir, { recursive: true });
    return { totalSaved: 0, totalUpdated: 0, filesProcessed: 0 };
  }

  const files = fs
    .readdirSync(jsonDir)
    .filter((f) => f.endsWith(".json"))
    .sort(); // ترتیب الفبایی

  if (!files.length) {
    console.log("📁 هیچ فایل JSON ای در scraped-json یافت نشد.");
    return { totalSaved: 0, totalUpdated: 0, filesProcessed: 0 };
  }

  console.log(`\n📦 شروع import از ${files.length} فایل JSON...\n`);

  let totalSaved = 0,
    totalUpdated = 0,
    filesProcessed = 0;

  for (const file of files) {
    const filePath = path.join(jsonDir, file);

    try {
      const raw = fs.readFileSync(filePath, "utf-8");
      const jsonData = JSON.parse(raw);

      // استخراج slug از نام فایل
      // فرمت نام فایل: size_rebar_8_2026-03-14_00-17.json
      // یا: size_black_sheet_2026-03-14_00-17.json
      const baseName = file.replace(".json", "");

      // حذف تاریخ و ساعت از انتها (فرمت: _YYYY-MM-DD_HH-MM)
      const datePattern = /_\d{4}-\d{2}-\d{2}_\d{2}-\d{2}$/;
      const slugPart = baseName.replace(datePattern, "");

      // پیدا کردن categorySlug متناظر
      let categorySlug = JSON_SLUG_TO_CATEGORY[slugPart] || null;

      // اگر مستقیم پیدا نشد، تلاش با حذف پیشوند size_
      if (!categorySlug && slugPart.startsWith("size_")) {
        const withoutPrefix = slugPart.replace("size_", "");
        // تبدیل underscore به dash
        const asDash = withoutPrefix.replace(/_/g, "-");
        // چک کنیم آیا این slug در SCRAPE_PAGES هست
        const found = SCRAPE_PAGES.find((p) => p.categorySlug === asDash);
        if (found) {
          categorySlug = found.categorySlug;
        } else {
          // شاید بدون تبدیل underscore مچ بشه
          const found2 = SCRAPE_PAGES.find(
            (p) => p.categorySlug === withoutPrefix,
          );
          if (found2) categorySlug = found2.categorySlug;
        }
      }

      if (!categorySlug) {
        console.warn(`  ⚠️  نتونستم slug رو از نام فایل تشخیص بدم: ${file}`);
        continue;
      }

      // تبدیل ساختار JSON به فرمت tablesData
      // ساختار JSON ورودی: آرایه‌ای از آبجکت‌ها با فیلدهای factoryName, headers, rows
      let tablesData = [];

      if (Array.isArray(jsonData)) {
        // اگر خود jsonData آرایه‌ای از جداول باشه
        tablesData = jsonData.map((table) => {
          const factoryName = table.factoryName || table.factory || "نامشخص";
          const headers = table.headers || [];
          const rows = (table.rows || []).map((row) => {
            // اگر row آرایه باشه (مقادیر خام)
            if (Array.isArray(row)) {
              return mapRawRowToProduct(headers, row);
            }
            // اگر row آبجکت باشه
            return normalizeRowObject(row, headers);
          });
          return { factoryName, headers, rows };
        });
      } else if (jsonData.tables) {
        // اگر ساختار { tables: [...] } باشه
        tablesData = jsonData.tables.map((table) => {
          const factoryName = table.factoryName || table.factory || "نامشخص";
          const headers = table.headers || [];
          const rows = (table.rows || []).map((row) => {
            if (Array.isArray(row)) {
              return mapRawRowToProduct(headers, row);
            }
            return normalizeRowObject(row, headers);
          });
          return { factoryName, headers, rows };
        });
      } else if (jsonData.factoryName || jsonData.factory) {
        // اگر یک جدول تکی باشه
        const factoryName =
          jsonData.factoryName || jsonData.factory || "نامشخص";
        const headers = jsonData.headers || [];
        const rows = (jsonData.rows || []).map((row) => {
          if (Array.isArray(row)) {
            return mapRawRowToProduct(headers, row);
          }
          return normalizeRowObject(row, headers);
        });
        tablesData = [{ factoryName, headers, rows }];
      }

      if (!tablesData.length) {
        console.warn(`  ⚠️  ساختار JSON ناشناخته: ${file}`);
        continue;
      }

      const { saved, updated } = await saveToDatabase(categorySlug, tablesData);
      totalSaved += saved;
      totalUpdated += updated;
      filesProcessed++;

      console.log(
        `  ✅ ${file} → slug: ${categorySlug} | جدید: ${saved} | آپدیت: ${updated}`,
      );
    } catch (err) {
      console.error(`  ❌ خطا در پردازش ${file}:`, err.message);
    }
  }

  console.log(
    `\n📊 نتیجه import: ${filesProcessed} فایل | ${totalSaved} جدید | ${totalUpdated} آپدیت\n`,
  );

  return { totalSaved, totalUpdated, filesProcessed };
};

// ─────────────────────────────────────────────────────────────────────────────
// تبدیل ردیف خام (آرایه مقادیر) به آبجکت محصول بر اساس هدرها
// ─────────────────────────────────────────────────────────────────────────────
const mapRawRowToProduct = (headers, values) => {
  const col = detectColumns(headers);

  const getName = (idx) =>
    idx != null && idx < values.length ? values[idx] : "";
  const getVal = (idx) =>
    idx != null && idx < values.length ? values[idx] : null;

  const priceTxt = getVal(col.price);
  const { price, isContact } = parsePrice(priceTxt);

  let weight = null;
  if (col.weight != null) {
    const wTxt = getVal(col.weight);
    if (wTxt) {
      const wNum = Number(toEnDigits(wTxt).replace(/[,،\s]/g, ""));
      if (!isNaN(wNum) && wNum > 0) weight = wNum;
    }
  }

  let trend = "unchanged";
  if (col.trend != null) {
    const trendTxt = getVal(col.trend) || "";
    if (trendTxt.includes("کاهش") || trendTxt.includes("↓")) trend = "down";
    else if (trendTxt.includes("افزایش") || trendTxt.includes("↑"))
      trend = "up";
  }

  return {
    productName: getName(col.name) || "",
    analyze: getVal(col.analyze),
    state: getVal(col.state),
    type: getVal(col.type),
    unit: getVal(col.unit) || "کیلوگرم",
    size: getVal(col.size),
    weight,
    dimensions: getVal(col.dimensions),
    loading_place: getVal(col.loading),
    length: getVal(col.length),
    standard: getVal(col.standard),
    pressure_class: getVal(col.pressure_class),
    updateDate: getVal(col.date),
    trend,
    isContact,
    scrapedPrice: price,
    rawHeaders: headers,
    rawValues: values,
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// نرمال‌سازی آبجکت ردیف (وقتی row از قبل آبجکت هست)
// ─────────────────────────────────────────────────────────────────────────────
const normalizeRowObject = (row, headers) => {
  // اگر قبلاً فرمت درست داره
  if (row.productName || row.name) {
    const priceTxt = row.scrapedPrice || row.scraped_price || row.price || null;
    let price = 0;
    let isContact = true;

    if (typeof priceTxt === "number" && priceTxt > 1000) {
      price = priceTxt;
      isContact = false;
    } else if (typeof priceTxt === "string") {
      const parsed = parsePrice(priceTxt);
      price = parsed.price;
      isContact = parsed.isContact;
    }

    let weight = null;
    if (row.weight) {
      const wNum = Number(
        toEnDigits(String(row.weight)).replace(/[,،\s]/g, ""),
      );
      if (!isNaN(wNum) && wNum > 0) weight = wNum;
    }

    return {
      productName: row.productName || row.name || "",
      analyze: row.analyze || null,
      state: row.state || null,
      type: row.type || null,
      unit: row.unit || "کیلوگرم",
      size: row.size || null,
      weight,
      dimensions: row.dimensions || null,
      loading_place: row.loading_place || row.loadingPlace || null,
      length: row.length || null,
      standard: row.standard || null,
      pressure_class: row.pressure_class || row.pressureClass || null,
      updateDate: row.updateDate || row.date || null,
      trend: row.trend || "unchanged",
      isContact,
      scrapedPrice: price,
      rawHeaders: row.rawHeaders || headers,
      rawValues: row.rawValues || [],
    };
  }

  // اگر آبجکت با کلیدهای فارسی باشه (مثلاً از کنسول مرورگر)
  // تلاش برای مپ کردن بر اساس هدرها
  const values = headers.map((h) => row[h] || "");
  return mapRawRowToProduct(headers, values);
};

// ─────────────────────────────────────────────────────────────────────────────
// تشخیص ستون‌ها از هدرها (مشترک بین scrapePage و mapRawRowToProduct)
// ─────────────────────────────────────────────────────────────────────────────
const detectColumns = (headers) => {
  const col = {};

  headers.forEach((h, i) => {
    const lh = h;
    if (
      (lh.includes("نوع") ||
        lh.includes("میلگرد") ||
        lh.includes("محصول") ||
        lh.includes("تیرآهن") ||
        lh.includes("ورق") ||
        lh.includes("لوله") ||
        lh.includes("پروفیل") ||
        lh.includes("قوطی") ||
        lh.includes("نبشی") ||
        lh.includes("ناودانی") ||
        lh.includes("سپری") ||
        lh.includes("توری") ||
        lh.includes("شمش") ||
        lh.includes("پیچ") ||
        lh.includes("مهره") ||
        lh.includes("واشر") ||
        lh.includes("فلنج") ||
        lh.includes("شیر") ||
        lh.includes("اتصال")) &&
      col.name == null
    )
      col.name = i;

    if (lh.includes("آنالیز")) col.analyze = i;
    if (lh.includes("حالت")) col.state = i;
    if (lh === "نوع" && col.type == null) col.type = i;
    if (lh.includes("واحد")) col.unit = i;
    if (lh.includes("سایز") || lh.includes("ضخامت")) col.size = i;
    if (lh.includes("وزن")) col.weight = i;
    if (lh.includes("ابعاد")) col.dimensions = i;
    if (lh.includes("بروز") || lh.includes("روز رسانی")) col.date = i;
    if (lh.includes("نوسان")) col.trend = i;
    if (lh.includes("بارگیری") || lh.includes("محل")) col.loading = i;
    if (lh.includes("قیمت")) col.price = i;
    if (lh.includes("طول")) col.length = i;
    if (lh.includes("استاندارد") || lh.includes("گرید")) col.standard = i;
    if (lh.includes("رده") || lh.includes("فشار")) col.pressure_class = i;
  });

  // فال‌بک
  if (col.name == null) col.name = 1;
  if (col.unit == null) {
    const idx = headers.findIndex((h) => h.includes("واحد"));
    col.unit = idx !== -1 ? idx : null;
  }
  if (col.date == null)
    col.date = headers.length > 3 ? headers.length - 3 : null;
  if (col.trend == null)
    col.trend = headers.length > 2 ? headers.length - 2 : null;
  if (col.price == null)
    col.price = headers.length > 0 ? headers.length - 1 : null;

  return col;
};

// ─────────────────────────────────────────────────────────────────────────────
// اسکرپ زنده تمام صفحات
// ─────────────────────────────────────────────────────────────────────────────
export const scrapeAll = async () => {
  console.log("\n🚀 شروع اسکرپ زنده تمام صفحات...\n");

  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const context = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      locale: "fa-IR",
      viewport: { width: 1920, height: 1080 },
    });

    const page = await context.newPage();

    let totalSaved = 0,
      totalUpdated = 0,
      errors = 0;

    for (let i = 0; i < SCRAPE_PAGES.length; i++) {
      const { categorySlug, url } = SCRAPE_PAGES[i];
      console.log(`\n[${i + 1}/${SCRAPE_PAGES.length}] دسته: ${categorySlug}`);

      try {
        const tablesData = await scrapePage(page, url);

        if (!tablesData || !tablesData.length) {
          console.warn(`  ⚠️  هیچ جدولی استخراج نشد`);
          continue;
        }

        // ذخیره JSON خام برای بکاپ
        const jsonDir = path.join(__dirname, "..", "..", "scraped-json");
        if (!fs.existsSync(jsonDir)) {
          fs.mkdirSync(jsonDir, { recursive: true });
        }

        const now = new Date();
        const dateStr = now.toISOString().slice(0, 10);
        const timeStr = `${String(now.getHours()).padStart(2, "0")}-${String(now.getMinutes()).padStart(2, "0")}`;
        const jsonFileName = `size_${categorySlug.replace(/-/g, "_")}_${dateStr}_${timeStr}.json`;
        const jsonPath = path.join(jsonDir, jsonFileName);

        fs.writeFileSync(
          jsonPath,
          JSON.stringify(tablesData, null, 2),
          "utf-8",
        );
        console.log(`  💾 JSON ذخیره شد: ${jsonFileName}`);

        // ذخیره در دیتابیس
        const { saved, updated } = await saveToDatabase(
          categorySlug,
          tablesData,
        );
        totalSaved += saved;
        totalUpdated += updated;

        console.log(`  ✅ جدید: ${saved} | آپدیت: ${updated}`);

        // تاخیر بین درخواست‌ها برای جلوگیری از بلاک شدن
        const delay = 3000 + Math.random() * 2000;
        await page.waitForTimeout(delay);
      } catch (err) {
        errors++;
        console.error(`  ❌ خطا در ${categorySlug}:`, err.message);

        // اگر خطای شبکه بود، صبر بیشتر
        if (
          err.message.includes("timeout") ||
          err.message.includes("net::ERR")
        ) {
          console.log("  ⏳ صبر 10 ثانیه...");
          await page.waitForTimeout(10_000);
        }
      }
    }

    console.log(
      `\n📊 نتیجه اسکرپ زنده: ${totalSaved} جدید | ${totalUpdated} آپدیت | ${errors} خطا\n`,
    );

    return { totalSaved, totalUpdated, errors };
  } catch (err) {
    console.error("❌ خطای کلی اسکرپر:", err.message);
    throw err;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// اسکرپ یک دسته خاص
// ─────────────────────────────────────────────────────────────────────────────
export const scrapeCategory = async (categorySlug) => {
  const pageInfo = SCRAPE_PAGES.find((p) => p.categorySlug === categorySlug);
  if (!pageInfo) {
    throw new Error(`دسته‌بندی یافت نشد: ${categorySlug}`);
  }

  console.log(`\n🚀 اسکرپ دسته: ${categorySlug}\n`);

  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const context = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      locale: "fa-IR",
      viewport: { width: 1920, height: 1080 },
    });

    const page = await context.newPage();
    const tablesData = await scrapePage(page, pageInfo.url);

    if (!tablesData || !tablesData.length) {
      console.warn("  ⚠️  هیچ جدولی استخراج نشد");
      return { saved: 0, updated: 0 };
    }

    // ذخیره JSON بکاپ
    const jsonDir = path.join(__dirname, "..", "..", "scraped-json");
    if (!fs.existsSync(jsonDir)) {
      fs.mkdirSync(jsonDir, { recursive: true });
    }

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);
    const timeStr = `${String(now.getHours()).padStart(2, "0")}-${String(now.getMinutes()).padStart(2, "0")}`;
    const jsonFileName = `size_${categorySlug.replace(/-/g, "_")}_${dateStr}_${timeStr}.json`;
    const jsonPath = path.join(jsonDir, jsonFileName);

    fs.writeFileSync(jsonPath, JSON.stringify(tablesData, null, 2), "utf-8");
    console.log(`  💾 JSON ذخیره شد: ${jsonFileName}`);

    const result = await saveToDatabase(categorySlug, tablesData);
    console.log(`  ✅ جدید: ${result.saved} | آپدیت: ${result.updated}`);

    return result;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// آپدیت productCount تمام دسته‌بندی‌ها
// ─────────────────────────────────────────────────────────────────────────────
export const updateAllCategoryCounts = async () => {
  console.log("\n📊 آپدیت تعداد محصولات تمام دسته‌بندی‌ها...\n");

  const categories = await Category.find({});
  let updatedCount = 0;

  for (const cat of categories) {
    const count = await Product.countDocuments({ category: cat._id });
    if (cat.productCount !== count) {
      await Category.updateOne({ _id: cat._id }, { productCount: count });
      updatedCount++;
    }
  }

  // آپدیت دسته‌بندی‌های والد (مجموع زیردسته‌ها)
  const parentCategories = await Category.find({ parent: null });
  for (const parent of parentCategories) {
    const children = await Category.find({ parent: parent._id });
    const totalCount = children.reduce(
      (sum, child) => sum + (child.productCount || 0),
      0,
    );
    if (parent.productCount !== totalCount) {
      await Category.updateOne(
        { _id: parent._id },
        { productCount: totalCount },
      );
    }
  }

  console.log(`  ✅ ${updatedCount} دسته‌بندی آپدیت شد\n`);
  return updatedCount;
};

// ─────────────────────────────────────────────────────────────────────────────
// لیست تمام صفحات قابل اسکرپ
// ─────────────────────────────────────────────────────────────────────────────
export const getScrapePages = () => {
  return SCRAPE_PAGES.map((p) => ({
    categorySlug: p.categorySlug,
    url: p.url,
  }));
};

// ─────────────────────────────────────────────────────────────────────────────
// Cron Job — اجرای خودکار اسکرپر
// ─────────────────────────────────────────────────────────────────────────────
export const startScrapeCron = () => {
  // هر روز ساعت 6 صبح و 12 ظهر و 6 عصر (به وقت تهران UTC+3:30)
  // UTC 2:30, 8:30, 14:30
  cron.schedule("30 2,8,14 * * *", async () => {
    console.log(
      `\n⏰ [CRON] شروع اسکرپ خودکار — ${new Date().toLocaleString("fa-IR")}\n`,
    );
    try {
      await scrapeAll();
      await updateAllCategoryCounts();
      console.log(
        `\n⏰ [CRON] اسکرپ خودکار تمام شد — ${new Date().toLocaleString("fa-IR")}\n`,
      );
    } catch (err) {
      console.error("❌ [CRON] خطا در اسکرپ خودکار:", err.message);
    }
  });

  console.log(
    "⏰ Cron Job اسکرپر فعال شد (هر روز ساعت 6:00, 12:00, 18:00 به وقت تهران)",
  );
};

export default {
  scrapeAll,
  scrapeCategory,
  importFromJsonFiles,
  updateAllCategoryCounts,
  getScrapePages,
  startScrapeCron,
};
