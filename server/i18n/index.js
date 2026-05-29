/**
 * ============================================================
 *  i18n/index.js
 *  فایل اصلی چندزبانگی - آهن‌آنلاین
 *  Central i18n Entry Point - AhanOnline
 * ============================================================
 *
 *  این فایل تمام دیکشنری‌های ترجمه را import کرده و
 *  یک آبجکت واحد برای استفاده در کل پروژه export می‌کند.
 *
 *  ساختار فایل‌ها:
 *  ├── index.js          ← (همین فایل) Export مرکزی
 *  ├── factories.js      ← نام کارخانه‌ها (37 کارخانه)
 *  ├── categories.js     ← دسته‌بندی محصولات (26 دسته)
 *  ├── columns.js        ← ستون‌های جدول (68 ستون)
 *  ├── values.js         ← مقادیر ثابت (واحدها، شهرها، گریدها، ...)
 *  └── slugs.js          ← اسلاگ‌های URL (~287 کلید)
 *
 *  زبان‌های پشتیبانی‌شده:
 *  - fa: فارسی (Persian)
 *  - en: English (انگلیسی)
 *  - ar: العربية (عربی)
 *
 *  نحوه استفاده:
 *  ─────────────
 *  const i18n = require('./i18n');
 *
 *  // دسترسی به ترجمه کارخانه
 *  i18n.factories["zob-ahan-esfahan"].fa  → "ذوب آهن اصفهان"
 *  i18n.factories["zob-ahan-esfahan"].en  → "Isfahan Steel (Zob Ahan)"
 *
 *  // دسترسی به ترجمه دسته‌بندی
 *  i18n.categories["beam"].fa             → "تیرآهن"
 *  i18n.categories["beam"].ar             → "عارضة حديد"
 *
 *  // دسترسی به ترجمه ستون جدول
 *  i18n.columns["price"].fa               → "قیمت"
 *  i18n.columns["weight"].en              → "Weight"
 *
 *  // دسترسی به مقادیر ثابت
 *  i18n.values["kg"].fa                   → "کیلوگرم"
 *  i18n.values["tehran"].en               → "Tehran"
 *
 *  // دسترسی به اسلاگ‌ها
 *  i18n.slugs["tir-ahan-14"].fa           → "تیرآهن ۱۴"
 *  i18n.slugs["milgerd-8"].en             → "Rebar Size 8"
 *
 *  // ────────────────────────────────────────
 *  // استفاده با تابع کمکی t()
 *  // ────────────────────────────────────────
 *  const lang = "fa"; // یا "en" یا "ar"
 *
 *  function t(dict, key, language) {
 *    if (i18n[dict] && i18n[dict][key]) {
 *      return i18n[dict][key][language] || i18n[dict][key]["fa"];
 *    }
 *    return key; // fallback: خود کلید برگردانده می‌شود
 *  }
 *
 *  t("factories", "zob-ahan-esfahan", "en")  → "Isfahan Steel (Zob Ahan)"
 *  t("categories", "beam", "ar")             → "عارضة حديد"
 *  t("columns", "price", "fa")               → "قیمت"
 *  t("slugs", "tir-ahan-14", "en")           → "IPE Beam Size 14"
 *
 * ============================================================
 */

// ─── Import All Dictionaries ─────────────────────────────────
const factories = require("./factories");
const categories = require("./categories");
const columns = require("./columns");
const values = require("./values");
const slugs = require("./slugs");

// ─── Supported Languages ────────────────────────────────────
const SUPPORTED_LANGUAGES = ["fa", "en", "ar"];
const DEFAULT_LANGUAGE = "fa";

// ─── Helper: Translation Function ───────────────────────────
/**
 * تابع کمکی ترجمه
 * @param {string} dict - نام دیکشنری ("factories", "categories", "columns", "values", "slugs")
 * @param {string} key - کلید ترجمه
 * @param {string} [lang="fa"] - زبان هدف
 * @returns {string} متن ترجمه‌شده یا خود کلید در صورت نبودن ترجمه
 *
 * @example
 *  t("factories", "zob-ahan-esfahan", "en") → "Isfahan Steel (Zob Ahan)"
 *  t("categories", "beam", "ar")            → "عارضة حديد"
 */
function t(dict, key, lang) {
  const language = SUPPORTED_LANGUAGES.includes(lang) ? lang : DEFAULT_LANGUAGE;

  const dictionaries = { factories, categories, columns, values, slugs };

  if (dictionaries[dict] && dictionaries[dict][key]) {
    return (
      dictionaries[dict][key][language] ||
      dictionaries[dict][key][DEFAULT_LANGUAGE] ||
      key
    );
  }

  return key;
}

// ─── Helper: Get All Keys of a Dictionary ────────────────────
/**
 * گرفتن تمام کلیدهای یک دیکشنری
 * @param {string} dict - نام دیکشنری
 * @returns {string[]} آرایه‌ای از کلیدها
 *
 * @example
 *  getKeys("factories") → ["zob-ahan-esfahan", "foolad-mobarakeh", ...]
 */
function getKeys(dict) {
  const dictionaries = { factories, categories, columns, values, slugs };

  if (dictionaries[dict]) {
    return Object.keys(dictionaries[dict]);
  }

  return [];
}

// ─── Helper: Get All Translations for a Language ─────────────
/**
 * گرفتن تمام ترجمه‌های یک دیکشنری برای یک زبان خاص
 * @param {string} dict - نام دیکشنری
 * @param {string} [lang="fa"] - زبان هدف
 * @returns {Object} آبجکت { key: translatedValue }
 *
 * @example
 *  getAll("categories", "en")
 *  → { beam: "IPE Beam", rebar: "Rebar", ... }
 */
function getAll(dict, lang) {
  const language = SUPPORTED_LANGUAGES.includes(lang) ? lang : DEFAULT_LANGUAGE;
  const dictionaries = { factories, categories, columns, values, slugs };

  if (!dictionaries[dict]) return {};

  const result = {};
  for (const [key, val] of Object.entries(dictionaries[dict])) {
    result[key] = val[language] || val[DEFAULT_LANGUAGE] || key;
  }

  return result;
}

// ─── Helper: Search Across All Dictionaries ──────────────────
/**
 * جستجو در تمام دیکشنری‌ها
 * @param {string} query - عبارت جستجو
 * @param {string} [lang="fa"] - زبان جستجو
 * @returns {Array<{dict: string, key: string, value: string}>}
 *
 * @example
 *  search("اصفهان", "fa")
 *  → [
 *      { dict: "factories", key: "zob-ahan-esfahan", value: "ذوب آهن اصفهان" },
 *      { dict: "values", key: "esfahan", value: "اصفهان" },
 *      ...
 *    ]
 */
function search(query, lang) {
  const language = SUPPORTED_LANGUAGES.includes(lang) ? lang : DEFAULT_LANGUAGE;
  const dictionaries = { factories, categories, columns, values, slugs };
  const results = [];

  if (!query || typeof query !== "string") return results;

  const lowerQuery = query.toLowerCase();

  for (const [dictName, dictObj] of Object.entries(dictionaries)) {
    for (const [key, val] of Object.entries(dictObj)) {
      const text = val[language] || val[DEFAULT_LANGUAGE] || "";
      if (text.toLowerCase().includes(lowerQuery)) {
        results.push({
          dict: dictName,
          key: key,
          value: text,
        });
      }
    }
  }

  return results;
}

// ─── Helper: Get Stats ──────────────────────────────────────
/**
 * آمار تعداد کلیدهای هر دیکشنری
 * @returns {Object} آبجکت { dictName: count, total: totalCount }
 *
 * @example
 *  getStats()
 *  → { factories: 37, categories: 26, columns: 68, values: 85, slugs: 287, total: 503 }
 */
function getStats() {
  const dictionaries = { factories, categories, columns, values, slugs };
  const stats = {};
  let total = 0;

  for (const [name, dict] of Object.entries(dictionaries)) {
    const count = Object.keys(dict).length;
    stats[name] = count;
    total += count;
  }

  stats.total = total;
  return stats;
}

// ─── Export ─────────────────────────────────────────────────
module.exports = {
  // ── Raw Dictionaries ───────────────────────────────────
  factories,
  categories,
  columns,
  values,
  slugs,

  // ── Constants ──────────────────────────────────────────
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE,

  // ── Helper Functions ───────────────────────────────────
  t,
  getKeys,
  getAll,
  search,
  getStats,
};
