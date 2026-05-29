// src/utils/translateProperNoun.js

const properNounTranslations = require("./properNounTranslations");

/**
 * ترجمه اسامی خاص بر اساس زبان فعلی سایت
 * @param {string} name - نام فارسی
 * @param {'fa'|'en'|'ar'} lang - زبان مقصد
 * @returns {string} نام ترجمه‌شده
 */
function translateProperNoun(name, lang) {
  if (!name) return "";
  if (lang === "fa") return name;
  return properNounTranslations[name]?.[lang] || name;
}

module.exports = translateProperNoun;
