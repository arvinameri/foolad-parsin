// diagnose.js — اسکریپت تشخیصی ساختار داده‌ها
// این فایل هیچ تغییری در دیتابیس نمی‌دهد — فقط می‌خواند و گزارش می‌دهد

const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/foolad_db";
const JSON_DIR = path.join(__dirname, "scraped-json");
const OUTPUT_FILE = path.join(__dirname, "diagnosis-report.txt");

// ─── Helper: Write to both console and file ──────────────────────
let reportLines = [];
function log(msg = "") {
  console.log(msg);
  reportLines.push(msg);
}

function logJSON(obj, maxLen = 2000) {
  const str = JSON.stringify(obj, null, 2);
  const truncated =
    str.length > maxLen
      ? str.substring(0, maxLen) + "\n  ... (truncated)"
      : str;
  log(truncated);
}

// ─── Deep array finder: recursively find arrays in an object ─────
function findArrays(obj, prefix = "root", results = [], depth = 0) {
  if (depth > 5) return results;
  if (Array.isArray(obj)) {
    results.push({
      path: prefix,
      length: obj.length,
      sampleKeys:
        obj.length > 0 && typeof obj[0] === "object" && obj[0] !== null
          ? Object.keys(obj[0])
          : [],
      firstItem: obj.length > 0 ? obj[0] : null,
    });
  } else if (typeof obj === "object" && obj !== null) {
    for (const [key, val] of Object.entries(obj)) {
      if (Array.isArray(val) || (typeof val === "object" && val !== null)) {
        findArrays(val, `${prefix}.${key}`, results, depth + 1);
      }
    }
  }
  return results;
}

// ══════════════════════════════════════════════════════════════════
async function main() {
  log("═".repeat(70));
  log("🔬 DIAGNOSIS REPORT — Steel Price Data Structure Analysis");
  log(`📅 Generated: ${new Date().toLocaleString("fa-IR")}`);
  log("═".repeat(70));

  // ════════════════════════════════════════════════════════════════
  // PART 1: JSON FILES
  // ════════════════════════════════════════════════════════════════
  log("\n" + "█".repeat(70));
  log("█  PART 1: JSON FILES ANALYSIS");
  log("█".repeat(70));

  if (!fs.existsSync(JSON_DIR)) {
    log(`\n❌ پوشه JSON یافت نشد: ${JSON_DIR}`);
    return;
  }

  const allFiles = fs.readdirSync(JSON_DIR).filter((f) => f.endsWith(".json"));
  log(`\n📂 Directory: ${JSON_DIR}`);
  log(`📄 Total JSON files: ${allFiles.length}\n`);

  // ── 1A: Quick summary of ALL files ──
  log("─".repeat(70));
  log("1A. Quick Summary — All Files:");
  log("─".repeat(70));

  let emptyFiles = [];
  let nonEmptyFiles = [];
  let parseErrors = [];

  for (const file of allFiles) {
    try {
      const raw = fs.readFileSync(path.join(JSON_DIR, file), "utf-8").trim();
      const sizeKB = (Buffer.byteLength(raw) / 1024).toFixed(1);

      // Remove BOM if present
      const clean = raw.replace(/^\uFEFF/, "");
      const data = JSON.parse(clean);

      // Find all arrays in the structure
      const arrays = findArrays(data);
      const isTopArray = Array.isArray(data);
      const topLength = isTopArray ? data.length : null;

      // Count "data rows" — items that look like they have price data
      let dataRowCount = 0;
      if (isTopArray) {
        dataRowCount = data.length;
      } else {
        // Find the largest array inside
        const largestArr = arrays.sort((a, b) => b.length - a.length)[0];
        dataRowCount = largestArr ? largestArr.length : 0;
      }

      const summary = isTopArray
        ? `Array[${data.length}]`
        : `Object{${Object.keys(data).join(", ")}}`;

      if (dataRowCount === 0) {
        emptyFiles.push(file);
        log(
          `  ⬜ ${file.padEnd(75)} ${sizeKB.padStart(6)}KB  ${summary}  → EMPTY`,
        );
      } else {
        nonEmptyFiles.push({ file, data, arrays, dataRowCount });
        log(
          `  🟢 ${file.padEnd(75)} ${sizeKB.padStart(6)}KB  ${summary}  → ${dataRowCount} rows`,
        );
      }
    } catch (e) {
      parseErrors.push({ file, error: e.message });
      log(`  🔴 ${file.padEnd(75)} PARSE ERROR: ${e.message.substring(0, 80)}`);
    }
  }

  log(
    `\n📊 Summary: ${nonEmptyFiles.length} with data | ${emptyFiles.length} empty | ${parseErrors.length} errors`,
  );

  // ── 1B: Detailed analysis of files WITH data ──
  log("\n" + "─".repeat(70));
  log("1B. Detailed Analysis — Files WITH Data:");
  log("─".repeat(70));

  if (nonEmptyFiles.length === 0) {
    log(
      "\n⚠️  ALL JSON FILES ARE EMPTY! The scraper might not be saving data properly.",
    );
    log("    Showing raw content of first 3 files for debugging:\n");

    for (const file of allFiles.slice(0, 3)) {
      const raw = fs.readFileSync(path.join(JSON_DIR, file), "utf-8");
      log(`\n  📄 ${file}:`);
      log(`  Size: ${raw.length} bytes`);
      log(`  Raw content (first 1000 chars):`);
      log("  " + "·".repeat(50));
      log("  " + raw.substring(0, 1000));
      log("  " + "·".repeat(50));
    }
  } else {
    // Show detailed structure of up to 5 non-empty files
    const samplesToShow = nonEmptyFiles.slice(0, 5);
    for (const { file, data, arrays, dataRowCount } of samplesToShow) {
      log(`\n  ┌─ 📄 ${file}`);
      log(`  │  Data rows: ${dataRowCount}`);

      if (Array.isArray(data)) {
        log(`  │  Structure: Top-level Array`);
        if (data.length > 0) {
          const first = data[0];
          log(`  │  First item keys: ${Object.keys(first).join(", ")}`);
          log(`  │  First item:`);
          const lines = JSON.stringify(first, null, 2).split("\n");
          for (const line of lines.slice(0, 20)) {
            log(`  │    ${line}`);
          }
          if (lines.length > 20)
            log(`  │    ... (${lines.length - 20} more lines)`);

          // Also show 2nd item if different structure
          if (data.length > 1) {
            const second = data[1];
            const keys2 = Object.keys(second).join(", ");
            if (keys2 !== Object.keys(first).join(", ")) {
              log(`  │  ⚠️ Second item has DIFFERENT keys: ${keys2}`);
            }
          }
        }
      } else {
        log(
          `  │  Structure: Object with keys: ${Object.keys(data).join(", ")}`,
        );
        log(`  │  Arrays found inside:`);
        for (const arr of arrays) {
          log(
            `  │    ${arr.path}: ${arr.length} items, keys: [${arr.sampleKeys.join(", ")}]`,
          );
        }
        // Show first item of the main data array
        const mainArr = arrays.sort((a, b) => b.length - a.length)[0];
        if (mainArr && mainArr.firstItem) {
          log(`  │  First item of ${mainArr.path}:`);
          const lines = JSON.stringify(mainArr.firstItem, null, 2).split("\n");
          for (const line of lines.slice(0, 20)) {
            log(`  │    ${line}`);
          }
        }
      }
      log(`  └${"─".repeat(60)}`);
    }
  }

  // ── 1C: Look for price-like fields across all files ──
  log("\n" + "─".repeat(70));
  log("1C. Field Name Discovery — What fields exist across files?");
  log("─".repeat(70));

  const allFieldNames = new Set();
  const fieldValueSamples = {};

  for (const { data } of nonEmptyFiles) {
    let items = [];
    if (Array.isArray(data)) {
      items = data.slice(0, 3);
    } else {
      const arrays = findArrays(data);
      const mainArr = arrays.sort((a, b) => b.length - a.length)[0];
      if (mainArr && mainArr.firstItem) {
        // Re-extract the actual array
        // Navigate to the array path
        const pathParts = mainArr.path.split(".").slice(1); // remove 'root'
        let current = data;
        for (const p of pathParts) current = current[p];
        if (Array.isArray(current)) items = current.slice(0, 3);
      }
    }

    for (const item of items) {
      if (typeof item === "object" && item !== null) {
        for (const [key, val] of Object.entries(item)) {
          allFieldNames.add(key);
          if (!fieldValueSamples[key]) fieldValueSamples[key] = [];
          if (fieldValueSamples[key].length < 3) {
            fieldValueSamples[key].push(
              typeof val === "string" ? val.substring(0, 80) : val,
            );
          }
        }
      }
    }
  }

  if (allFieldNames.size > 0) {
    log(`\n  All unique field names found (${allFieldNames.size}):\n`);
    for (const field of [...allFieldNames].sort()) {
      const samples = (fieldValueSamples[field] || [])
        .map((v) => JSON.stringify(v))
        .join(" | ");
      log(`    📌 "${field}" → samples: ${samples.substring(0, 120)}`);
    }
  } else {
    log("\n  ⚠️ No fields discovered (all files appear empty)");
  }

  // ════════════════════════════════════════════════════════════════
  // PART 2: MONGODB ANALYSIS
  // ════════════════════════════════════════════════════════════════
  log("\n" + "█".repeat(70));
  log("█  PART 2: MONGODB DATABASE ANALYSIS");
  log("█".repeat(70));

  try {
    await mongoose.connect(MONGO_URI);
    log(`\n✅ Connected to: ${MONGO_URI}\n`);

    // List all collections
    const collections = await mongoose.connection.db
      .listCollections()
      .toArray();
    log("─".repeat(70));
    log("2A. All Collections:");
    log("─".repeat(70));

    for (const col of collections) {
      const count = await mongoose.connection.db
        .collection(col.name)
        .countDocuments();
      const marker = count > 100 ? "🟢" : count > 0 ? "🟡" : "⬜";
      log(
        `  ${marker} ${col.name.padEnd(30)} → ${count.toLocaleString()} documents`,
      );
    }

    // Analyze product-like collections in detail
    log("\n" + "─".repeat(70));
    log("2B. Detailed Product Collection Analysis:");
    log("─".repeat(70));

    // Try common product collection names
    const productLike = collections.filter(
      (c) =>
        c.name.includes("product") ||
        c.name.includes("steel") ||
        c.name.includes("item") ||
        c.name.includes("price"),
    );

    // If none found, just use the biggest collections
    const toAnalyze =
      productLike.length > 0 ? productLike : collections.slice(0, 5);

    for (const col of toAnalyze) {
      const collName = col.name;
      const count = await mongoose.connection.db
        .collection(collName)
        .countDocuments();

      log(`\n  ┌─ Collection: "${collName}" (${count} docs)`);

      // Get 5 sample documents
      const samples = await mongoose.connection.db
        .collection(collName)
        .find()
        .limit(5)
        .toArray();

      if (samples.length > 0) {
        // Collect all field names across samples
        const fieldSet = new Set();
        for (const s of samples) {
          for (const k of Object.keys(s)) fieldSet.add(k);
        }
        log(`  │  Fields: ${[...fieldSet].join(", ")}`);

        // Show 3 full samples
        for (let i = 0; i < Math.min(samples.length, 3); i++) {
          log(`  │`);
          log(`  │  ── Sample ${i + 1} ──`);
          const lines = JSON.stringify(samples[i], null, 2).split("\n");
          for (const line of lines.slice(0, 30)) {
            log(`  │  ${line}`);
          }
          if (lines.length > 30)
            log(`  │  ... (${lines.length - 30} more lines)`);
        }

        // Show distinct values for category-like fields
        const catFields = [...fieldSet].filter(
          (f) =>
            f.toLowerCase().includes("categ") ||
            f.toLowerCase().includes("type") ||
            f.toLowerCase().includes("kind") ||
            f.toLowerCase().includes("group"),
        );

        for (const cf of catFields) {
          try {
            const distinct = await mongoose.connection.db
              .collection(collName)
              .distinct(cf);
            log(`  │`);
            log(`  │  📊 Distinct "${cf}" values (${distinct.length}):`);
            for (const v of distinct.slice(0, 30)) {
              log(`  │     • ${v}`);
            }
            if (distinct.length > 30)
              log(`  │     ... and ${distinct.length - 30} more`);
          } catch {}
        }

        // Show distinct values for price-like fields
        const priceFields = [...fieldSet].filter(
          (f) =>
            f.toLowerCase().includes("price") ||
            f.toLowerCase().includes("cost") ||
            f.toLowerCase() === "amount",
        );
        if (priceFields.length > 0) {
          log(`  │`);
          log(`  │  💰 Price-like fields: ${priceFields.join(", ")}`);
          // Show range
          for (const pf of priceFields) {
            try {
              const minDoc = await mongoose.connection.db
                .collection(collName)
                .find({ [pf]: { $gt: 0 } })
                .sort({ [pf]: 1 })
                .limit(1)
                .toArray();
              const maxDoc = await mongoose.connection.db
                .collection(collName)
                .find({ [pf]: { $gt: 0 } })
                .sort({ [pf]: -1 })
                .limit(1)
                .toArray();
              if (minDoc.length > 0 && maxDoc.length > 0) {
                log(
                  `  │     "${pf}" range: ${minDoc[0][pf]?.toLocaleString()} — ${maxDoc[0][pf]?.toLocaleString()}`,
                );
              }
            } catch {}
          }
        }

        // Show distinct values for factory/brand-like fields
        const factoryFields = [...fieldSet].filter(
          (f) =>
            f.toLowerCase().includes("factory") ||
            f.toLowerCase().includes("brand") ||
            f.toLowerCase().includes("producer") ||
            f.toLowerCase().includes("manufacturer"),
        );
        for (const ff of factoryFields) {
          try {
            const distinct = await mongoose.connection.db
              .collection(collName)
              .distinct(ff);
            log(`  │`);
            log(`  │  🏭 Distinct "${ff}" values (${distinct.length}):`);
            for (const v of distinct.slice(0, 20)) {
              log(`  │     • ${v}`);
            }
          } catch {}
        }
      }
      log(`  └${"─".repeat(60)}`);
    }

    // 2C: Check if there's a Mongoose model file we can learn from
    log("\n" + "─".repeat(70));
    log("2C. Looking for Mongoose model files...");
    log("─".repeat(70));

    const modelDirs = [
      path.join(__dirname, "models"),
      path.join(__dirname, "model"),
      path.join(__dirname, "src", "models"),
    ];

    for (const dir of modelDirs) {
      if (fs.existsSync(dir)) {
        const modelFiles = fs
          .readdirSync(dir)
          .filter((f) => f.endsWith(".js") || f.endsWith(".ts"));
        log(`\n  📁 ${dir}:`);
        for (const mf of modelFiles) {
          log(`    📄 ${mf}`);
          // Read and show the model definition
          const content = fs.readFileSync(path.join(dir, mf), "utf-8");
          // Extract schema definition (first 2000 chars)
          const schemaMatch = content.match(
            /new\s+(?:mongoose\.)?Schema\s*\(\s*\{[\s\S]*?\}\s*\)/,
          );
          if (schemaMatch) {
            log(`    Schema definition found:`);
            const lines = schemaMatch[0].split("\n").slice(0, 40);
            for (const line of lines) {
              log(`      ${line}`);
            }
          } else {
            // Just show first 1500 chars
            log(`    Content (first 1500 chars):`);
            log(`    ${content.substring(0, 1500)}`);
          }
        }
      }
    }

    await mongoose.disconnect();
    log("\n🔌 MongoDB disconnected.");
  } catch (err) {
    log(`\n❌ MongoDB Error: ${err.message}`);
  }

  // ════════════════════════════════════════════════════════════════
  // SAVE REPORT
  // ════════════════════════════════════════════════════════════════
  const report = reportLines.join("\n");
  fs.writeFileSync(OUTPUT_FILE, report, "utf-8");
  log("\n" + "═".repeat(70));
  log(`✅ Report saved to: ${OUTPUT_FILE}`);
  log(`   File size: ${(Buffer.byteLength(report) / 1024).toFixed(1)} KB`);
  log("═".repeat(70));
  log("\n📋 لطفاً محتوای فایل diagnosis-report.txt را اینجا بفرستید");
  log(
    "   تا اسکریپت نهایی updatePrices.js را بر اساس ساختار واقعی داده‌ها بنویسم.\n",
  );
}

main().catch((err) => {
  console.error("Fatal error:", err);
  mongoose.disconnect().catch(() => {});
});
