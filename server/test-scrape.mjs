// server/test-scrape.mjs
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();

await page.route("**/*.{png,jpg,jpeg,gif,webp,svg,woff,woff2,ttf}", (r) =>
  r.abort(),
);

console.log("🌐 در حال باز کردن صفحه...");
await page.goto("https://ahanmelal.com/rebar/plain-rebar-price", {
  waitUntil: "domcontentloaded",
  timeout: 30000,
});

await page.waitForSelector(".box-table-price", { timeout: 15000 });
console.log("✅ صفحه لود شد\n");

const tables = await page.$$eval(".box-table-price", (containers) => {
  // ── تبدیل ارقام فارسی/عربی به انگلیسی ─────────────────────────────────────
  const toEn = (str) => {
    if (!str) return "";
    return str
      .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d).toString())
      .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d).toString());
  };

  // ── پارس قیمت از یک سلول ────────────────────────────────────────────────────
  const extractPrice = (cell) => {
    if (!cell) return { price: null, isContact: true };

    const txt = cell.textContent?.trim() || "";

    // تماس / عدم تولید
    if (txt.includes("تماس") || txt.includes("عدم")) {
      return { price: null, isContact: true };
    }

    // اول data-price2 روی خود div
    const dp2div = cell.getAttribute("data-price2");
    if (dp2div) {
      const n = Number(toEn(dp2div).replace(/[,،\s]/g, ""));
      if (!isNaN(n) && n > 10000) return { price: n, isContact: false };
    }

    // data-price2 روی span داخل div
    const spanEl = cell.querySelector("[data-price2]");
    if (spanEl) {
      const dp2span = spanEl.getAttribute("data-price2");
      const n = Number(toEn(dp2span).replace(/[,،\s]/g, ""));
      if (!isNaN(n) && n > 10000) return { price: n, isContact: false };
    }

    // data-price روی خود div
    const dpdiv = cell.getAttribute("data-price");
    if (dpdiv) {
      const n = Number(toEn(dpdiv).replace(/[,،\s]/g, ""));
      if (!isNaN(n) && n > 10000) return { price: n, isContact: false };
    }

    // textContent (ممکن است فارسی باشد)
    const cleaned = toEn(txt).replace(/[,،\s]/g, "");
    const n = Number(cleaned);
    if (!isNaN(n) && n > 10000) return { price: n, isContact: false };

    // هیچکدام کار نکرد → تماس بگیرید
    return { price: null, isContact: true };
  };

  return containers.map((container) => {
    const factoryName =
      container.querySelector("h2.factorytitle")?.textContent?.trim() ||
      "نامشخص";

    const updateSpans = container.querySelectorAll(".grayupdate span");
    const lastUpdate = updateSpans[0]?.textContent?.trim() || null;

    // ── خواندن هدرها برای تشخیص پویای ستون‌ها ────────────────────────────────
    const headerEls = container.querySelectorAll(".tr.gridHeader .th");
    const headers = [...headerEls].map((th) => th.textContent.trim());

    // نقشه نام ستون → index
    const colIndex = {};
    headers.forEach((h, i) => {
      if (h.includes("نوع") && !h.includes("واحد"))
        colIndex.name = colIndex.name ?? i;
      if (h.includes("آنالیز")) colIndex.analyze = i;
      if (h.includes("حالت")) colIndex.state = i;
      if (h === "نوع" || h.includes("نوع")) colIndex.type = colIndex.type ?? i;
      if (h.includes("واحد")) colIndex.unit = i;
      if (h.includes("سایز") || h.includes("ضخامت")) colIndex.size = i;
      if (h.includes("وزن")) colIndex.weight = i;
      if (h.includes("بروز") || h.includes("روز")) colIndex.date = i;
      if (h.includes("نوسان")) colIndex.trend = i;
      if (h.includes("قیمت")) colIndex.price = i;
    });

    const rows = [];
    container.querySelectorAll(".tr.trbody").forEach((tr) => {
      const cells = tr.querySelectorAll(".td");
      if (cells.length < 4) return;

      // نوسان
      const trendCell = colIndex.trend != null ? cells[colIndex.trend] : null;
      const trendCls = trendCell?.className || "";
      const trend = trendCls.includes("greencolor")
        ? "down"
        : trendCls.includes("redcolor")
          ? "up"
          : "unchanged";

      // قیمت
      const priceCell =
        colIndex.price != null
          ? cells[colIndex.price]
          : cells[cells.length - 1];
      const { price, isContact } = extractPrice(priceCell);

      // وزن (اگر وجود داشت)
      const weightCell =
        colIndex.weight != null ? cells[colIndex.weight] : null;
      const weightTxt = weightCell?.textContent?.trim() || null;
      const weight =
        weightTxt && !isNaN(toEn(weightTxt)) ? Number(toEn(weightTxt)) : null;

      rows.push({
        نام: cells[colIndex.name ?? 1]?.textContent?.trim() || "",
        آنالیز: cells[colIndex.analyze ?? 2]?.textContent?.trim() || "-",
        حالت: cells[colIndex.state ?? 3]?.textContent?.trim() || "-",
        نوع: cells[colIndex.type ?? 4]?.textContent?.trim() || "-",
        واحد: cells[colIndex.unit ?? 5]?.textContent?.trim() || "کیلوگرم",
        سایز: cells[colIndex.size ?? 6]?.textContent?.trim() || "-",
        وزن: weight,
        بروزرسانی: cells[colIndex.date ?? 8]?.textContent?.trim() || null,
        نوسان: trend,
        isContact: isContact,
        قیمت: price,
      });
    });

    return {
      factoryName,
      lastUpdate,
      headers,
      rowCount: rows.length,
      rows,
    };
  });
});

// ── نمایش ─────────────────────────────────────────────────────────────────────
let totalProducts = 0;

for (const table of tables) {
  console.log("═".repeat(70));
  console.log(`🏭 ${table.factoryName}`);
  console.log(`📅 آخرین بروزرسانی: ${table.lastUpdate || "—"}`);
  console.log(`📊 ستون‌ها: ${table.headers.join(" | ")}`);
  console.log(`📦 تعداد محصول: ${table.rowCount}`);
  console.log("─".repeat(70));

  for (const row of table.rows) {
    const priceStr = row.isContact
      ? "📞 تماس بگیرید"
      : row.قیمت
        ? `💰 ${row.قیمت.toLocaleString("fa-IR")} تومان`
        : "📞 تماس بگیرید";

    const trendStr =
      row.نوسان === "down"
        ? "🟢 کاهش"
        : row.نوسان === "up"
          ? "🔴 افزایش"
          : "⚪ ثابت";

    const weightStr = row.وزن ? ` | وزن: ${row.وزن}` : "";

    console.log(
      `  سایز ${String(row.سایز).padEnd(5)}` +
        ` | ${row.نام.padEnd(38)}` +
        ` | ${row.آنالیز.padEnd(4)}` +
        ` | ${row.حالت.padEnd(18)}` +
        ` | ${priceStr}` +
        ` | ${trendStr}` +
        weightStr,
    );
  }

  totalProducts += table.rowCount;
  console.log();
}

console.log("═".repeat(70));
console.log(`✅ جمع کل: ${tables.length} کارخانه | ${totalProducts} محصول`);

await browser.close();
