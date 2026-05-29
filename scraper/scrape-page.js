const axios = require("axios");
const cheerio = require("cheerio");
const fs = require("fs");
const path = require("path");

// ===================== تنظیمات =====================
const TARGET_URL =
  process.argv[2] || "https://ahanmelal.com/rebar/ribbed-rebar-price";
const OUTPUT_DIR = path.join(__dirname, "output");
const PARENT_SELECTOR = "#tableList";
const RETRY_COUNT = 3;
const RETRY_DELAY = 3000;
// ===================================================

// ساخت پوشه خروجی
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// تابع sleep
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// تابع ساخت نام فایل از URL
function makeFileName(url) {
  try {
    const u = new URL(url);
    // مثلاً rebar/ribbed-rebar-price → rebar_ribbed-rebar-price
    return (
      u.pathname
        .replace(/^\//, "")
        .replace(/\//g, "_")
        .replace(/[^a-zA-Z0-9_-]/g, "") || "index"
    );
  } catch {
    return "output";
  }
}

// تابع اصلی دانلود صفحه با retry
async function fetchPage(url, retries = RETRY_COUNT) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(`\n📥 دانلود صفحه (تلاش ${attempt}/${retries}): ${url}`);
      const response = await axios.get(url, {
        timeout: 30000,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "fa-IR,fa;q=0.9,en;q=0.8",
          "Accept-Encoding": "gzip, deflate, br",
          Connection: "keep-alive",
        },
      });
      console.log(
        `✅ دانلود موفق — حجم: ${(response.data.length / 1024).toFixed(1)} KB`,
      );
      return response.data;
    } catch (err) {
      console.error(`❌ خطا در تلاش ${attempt}: ${err.message}`);
      if (attempt < retries) {
        console.log(`⏳ صبر ${RETRY_DELAY / 1000} ثانیه...`);
        await sleep(RETRY_DELAY);
      }
    }
  }
  throw new Error(`دانلود ناموفق بعد از ${retries} تلاش: ${url}`);
}

// تابع استخراج متن تمیز از یک المان
function cleanText($el) {
  // حذف تگ‌های svg و i (آیکون‌ها)
  $el.find("svg, i, img").remove();
  let text = $el.text().trim();
  // حذف فاصله‌های اضافی
  text = text.replace(/\s+/g, " ").trim();
  return text;
}

// تابع اصلی استخراج جداول
function extractTables(html, url) {
  const $ = cheerio.load(html);
  const parent = $(PARENT_SELECTOR);

  if (!parent.length) {
    console.error(`❌ سلکتور "${PARENT_SELECTOR}" پیدا نشد!`);
    return { url, tables: [], totalRows: 0, totalTables: 0 };
  }

  const sections = parent.children("section");
  console.log(`\n🔍 تعداد section پیدا شده: ${sections.length}`);

  const tables = [];
  let totalRows = 0;

  sections.each((sectionIndex, section) => {
    const $section = $(section);

    // پیدا کردن div اصلی جدول (filterTable)
    const $tableDiv = $section.find(".filterTable, .box-table-price").first();
    if (!$tableDiv.length) {
      console.log(`  ⚠️  section ${sectionIndex + 1}: جدول پیدا نشد — رد شد`);
      return; // continue
    }

    // نام جدول از title attribute
    let tableName = $tableDiv.attr("title") || "";
    if (!tableName) {
      // اگه title نبود، از متن عنوان بالای جدول بخون
      tableName = $section
        .find(".top-table, .toptable-sticky")
        .first()
        .text()
        .trim();
    }
    if (!tableName) {
      tableName = `جدول ${sectionIndex + 1}`;
    }
    // تمیز کردن نام
    tableName = tableName.replace(/\s+/g, " ").trim();

    // data-avg-price
    const avgPrice = $tableDiv.attr("data-avg-price") || "";

    // پیدا کردن هدرها — داینامیک
    const $gridHeader = $section.find(".gridHeader").first();
    if (!$gridHeader.length) {
      console.log(
        `  ⚠️  section ${sectionIndex + 1} (${tableName}): هدر پیدا نشد — رد شد`,
      );
      return;
    }

    const headers = [];
    $gridHeader.children().each((i, th) => {
      const headerText = cleanText($(th));
      if (headerText) {
        headers.push(headerText);
      }
    });

    if (headers.length === 0) {
      console.log(
        `  ⚠️  section ${sectionIndex + 1} (${tableName}): هدر خالی — رد شد`,
      );
      return;
    }

    // پیدا کردن ردیف‌ها
    const $rows = $section.find(".trbody");
    const rows = [];

    $rows.each((rowIndex, row) => {
      const $row = $(row);
      const cells = [];

      $row.children().each((cellIndex, cell) => {
        const $cell = $(cell);
        const cellText = cleanText($cell);
        cells.push(cellText);
      });

      // ساخت آبجکت با نام ستون‌ها
      const rowObj = {};
      headers.forEach((header, idx) => {
        rowObj[header] = idx < cells.length ? cells[idx] : "";
      });

      // اگه سلول‌های اضافی بود (بیشتر از هدر)
      if (cells.length > headers.length) {
        for (let i = headers.length; i < cells.length; i++) {
          rowObj[`extra_${i}`] = cells[i];
        }
      }

      rows.push(rowObj);
    });

    const hasHaalat = headers.includes("حالت");
    const selectorIndex = sectionIndex + 1;
    // محاسبه nth-child واقعی
    // چون sections فقط المان‌های section هستن، باید nth-child واقعی رو حساب کنیم
    // ولی ما مستقیم از index section استفاده می‌کنیم

    const tableInfo = {
      index: tables.length + 1,
      name: tableName,
      avgPrice: avgPrice,
      headerCount: headers.length,
      headers: headers,
      hasHaalat: hasHaalat,
      rowCount: rows.length,
      rows: rows,
    };

    tables.push(tableInfo);
    totalRows += rows.length;

    console.log(
      `  ✅ جدول ${tableInfo.index}: "${tableName}" — ${headers.length} ستون — ${rows.length} ردیف${hasHaalat ? " — دارای ستون حالت" : ""}`,
    );
  });

  return {
    url: url,
    scrapedAt: new Date().toISOString(),
    totalTables: tables.length,
    totalRows: totalRows,
    tables: tables,
  };
}

// تابع ذخیره خروجی
function saveOutput(data, url) {
  const baseName = makeFileName(url);

  // ذخیره JSON
  const jsonPath = path.join(OUTPUT_DIR, `${baseName}.json`);
  fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2), "utf-8");
  console.log(`\n💾 JSON ذخیره شد: ${jsonPath}`);

  // ذخیره CSV
  const csvPath = path.join(OUTPUT_DIR, `${baseName}.csv`);
  const csvLines = [];

  // هدر CSV: اضافه کردن نام جدول + همه ستون‌های ممکن
  // اول پیدا کن بیشترین تعداد ستون کدوم جدوله
  const allHeaders = new Set();
  allHeaders.add("نام جدول");
  data.tables.forEach((t) => {
    t.headers.forEach((h) => allHeaders.add(h));
  });
  const csvHeaders = Array.from(allHeaders);
  csvLines.push(csvHeaders.join(","));

  data.tables.forEach((table) => {
    table.rows.forEach((row) => {
      const values = csvHeaders.map((h) => {
        if (h === "نام جدول") return `"${table.name}"`;
        const val = row[h] || "";
        // escape کردن کاما و گیومه
        return `"${val.replace(/"/g, '""')}"`;
      });
      csvLines.push(values.join(","));
    });
  });

  fs.writeFileSync(csvPath, "\uFEFF" + csvLines.join("\n"), "utf-8");
  console.log(`💾 CSV ذخیره شد: ${csvPath}`);

  // ذخیره گزارش متنی
  const reportPath = path.join(OUTPUT_DIR, `${baseName}_report.txt`);
  const reportLines = [];
  reportLines.push(`گزارش استخراج داده`);
  reportLines.push(`${"=".repeat(60)}`);
  reportLines.push(`URL: ${data.url}`);
  reportLines.push(`زمان استخراج: ${data.scrapedAt}`);
  reportLines.push(`تعداد کل جداول: ${data.totalTables}`);
  reportLines.push(`تعداد کل ردیف‌ها: ${data.totalRows}`);
  reportLines.push(`${"=".repeat(60)}\n`);

  data.tables.forEach((table) => {
    reportLines.push(`جدول ${table.index}: ${table.name}`);
    reportLines.push(
      `  ستون‌ها (${table.headerCount}): ${table.headers.join(" | ")}`,
    );
    reportLines.push(`  تعداد ردیف: ${table.rowCount}`);
    reportLines.push(`  دارای ستون حالت: ${table.hasHaalat ? "بله" : "خیر"}`);
    if (table.avgPrice) {
      reportLines.push(`  میانگین قیمت: ${table.avgPrice}`);
    }
    reportLines.push("");
  });

  fs.writeFileSync(reportPath, reportLines.join("\n"), "utf-8");
  console.log(`📋 گزارش ذخیره شد: ${reportPath}`);
}

// اجرای اصلی
async function main() {
  console.log("🚀 شروع استخراج...");
  console.log(`🔗 URL: ${TARGET_URL}`);
  console.log(`📂 پوشه خروجی: ${OUTPUT_DIR}`);

  try {
    const html = await fetchPage(TARGET_URL);
    const data = extractTables(html, TARGET_URL);

    if (data.totalTables === 0) {
      console.error("\n❌ هیچ جدولی استخراج نشد!");
      console.log(
        "💡 احتمالاً ساختار صفحه تغییر کرده یا محتوا با JavaScript لود میشه.",
      );
      process.exit(1);
    }

    saveOutput(data, TARGET_URL);

    // خلاصه نهایی
    console.log("\n" + "=".repeat(60));
    console.log("📊 خلاصه نهایی:");
    console.log(`   جداول: ${data.totalTables}`);
    console.log(`   ردیف‌ها: ${data.totalRows}`);
    console.log("=".repeat(60));

    // بررسی تطابق با عدد مورد انتظار
    console.log("\n🔎 برای بررسی صحت:");
    console.log(
      "   1. فایل گزارش رو باز کن و تعداد ردیف هر جدول رو با سایت مقایسه کن",
    );
    console.log("   2. فایل CSV رو باز کن و چند ردیف نمونه رو چک کن");
    console.log("   3. مطمئن شو تعداد جداول = 48 (یا عدد مورد انتظار)");
  } catch (err) {
    console.error(`\n💥 خطای کلی: ${err.message}`);
    process.exit(1);
  }
}

main();

//این کدهایی که در ادامه میبینید دقیق ترین و کامل ترین ورژن اسکریپینگ هستند
// با دادن  url  درست کاملا درست و صحیح تک به تک جداول رو با ستون ها و ردیف های کاملا درست اسکریپینگ انجام میدهد
(function () {
  const PARENT_SELECTOR = "#tableList";
  const parent = document.querySelector(PARENT_SELECTOR);
  if (!parent) {
    console.error("❌ سلکتور #tableList پیدا نشد!");
    return;
  }

  const sections = parent.querySelectorAll(":scope > section");
  console.log("🔍 تعداد section: " + sections.length);

  const tables = [];
  let totalRows = 0;

  sections.forEach(function (section, sectionIndex) {
    const tableDiv = section.querySelector(".filterTable, .box-table-price");
    if (!tableDiv) return;

    let tableName = tableDiv.getAttribute("title") || "";
    if (!tableName) {
      const topTable = section.querySelector(".top-table, .toptable-sticky");
      tableName = topTable ? topTable.textContent.trim() : "";
    }
    if (!tableName) tableName = "جدول " + (sectionIndex + 1);
    tableName = tableName.replace(/\s+/g, " ").trim();

    const gridHeader = section.querySelector(".gridHeader");
    if (!gridHeader) return;

    const headers = [];
    gridHeader.querySelectorAll(":scope > div").forEach(function (th) {
      const clone = th.cloneNode(true);
      clone.querySelectorAll("svg, i, img").forEach(function (el) {
        el.remove();
      });
      const text = clone.textContent.replace(/\s+/g, " ").trim();
      if (text) headers.push(text);
    });

    if (headers.length === 0) return;

    const rowElements = section.querySelectorAll(".trbody");
    const rows = [];

    rowElements.forEach(function (row) {
      const cells = [];
      row.querySelectorAll(":scope > div").forEach(function (cell) {
        const clone = cell.cloneNode(true);
        clone.querySelectorAll("svg, i, img").forEach(function (el) {
          el.remove();
        });
        cells.push(clone.textContent.replace(/\s+/g, " ").trim());
      });

      const rowObj = {};
      headers.forEach(function (header, idx) {
        rowObj[header] = idx < cells.length ? cells[idx] : "";
      });
      rows.push(rowObj);
    });

    tables.push({
      index: tables.length + 1,
      name: tableName,
      headerCount: headers.length,
      headers: headers,
      rowCount: rows.length,
      rows: rows,
    });
    totalRows += rows.length;
    console.log(
      "✅ جدول " +
        tables.length +
        ': "' +
        tableName +
        '" — ' +
        headers.length +
        " ستون — " +
        rows.length +
        " ردیف",
    );
  });

  var now = new Date();
  var dateStr = now.toISOString().slice(0, 10);
  var timeStr = now.toTimeString().slice(0, 5).replace(":", "-");
  var pageName = window.location.pathname.replace(/\//g, "_").replace(/^_/, "");
  var fileName = pageName + "_" + dateStr + "_" + timeStr;

  var result = {
    url: window.location.href,
    scrapedAt: now.toISOString(),
    totalTables: tables.length,
    totalRows: totalRows,
    tables: tables,
  };

  // دانلود JSON
  var jsonBlob = new Blob([JSON.stringify(result, null, 2)], {
    type: "application/json",
  });
  var jsonUrl = URL.createObjectURL(jsonBlob);
  var a1 = document.createElement("a");
  a1.href = jsonUrl;
  a1.download = fileName + ".json";
  a1.click();
  URL.revokeObjectURL(jsonUrl);

  // ساخت CSV
  var allHeaders = ["نام جدول"];
  result.tables.forEach(function (t) {
    t.headers.forEach(function (h) {
      if (allHeaders.indexOf(h) === -1) allHeaders.push(h);
    });
  });

  var csvLines = [allHeaders.join(",")];
  result.tables.forEach(function (table) {
    table.rows.forEach(function (row) {
      var values = allHeaders.map(function (h) {
        if (h === "نام جدول") return '"' + table.name + '"';
        var val = row[h] || "";
        return '"' + val.replace(/"/g, '""') + '"';
      });
      csvLines.push(values.join(","));
    });
  });

  var csvBlob = new Blob(["\uFEFF" + csvLines.join("\n")], {
    type: "text/csv;charset=utf-8",
  });
  var csvUrl = URL.createObjectURL(csvBlob);
  var a2 = document.createElement("a");
  a2.href = csvUrl;
  a2.download = fileName + ".csv";
  a2.click();
  URL.revokeObjectURL(csvUrl);

  console.log("\n" + "=".repeat(50));
  console.log(
    "📊 جداول: " + result.totalTables + " | ردیف‌ها: " + result.totalRows,
  );
  console.log("=".repeat(50));
  console.log("📥 فایل‌ها: " + fileName + ".json و .csv دانلود شد!");
})();
