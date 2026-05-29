// client/src/utils/productTranslator.js
// ═══════════════════════════════════════════════════════════════════════════
// سیستم ترجمه الگومحور (Pattern-based) برای محصولات فولادی
// نسخه: 2.0.0 — اصلاح‌شده و تکمیل‌شده
// ═══════════════════════════════════════════════════════════════════════════

/**
 * تبدیل ارقام فارسی/عربی به لاتین
 */
function normalizeDigits(str) {
  if (!str) return "";
  return str
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660));
}

/**
 * تبدیل حروف فارسی خاص به معادل عربی
 * گ→ك  پ→ب  چ→ج  ژ→ز
 */
function persianToArabicChars(str) {
  if (!str) return "";
  return str
    .replace(/گ/g, "ك")
    .replace(/پ/g, "ب")
    .replace(/چ/g, "ج")
    .replace(/ژ/g, "ز")
    .replace(/ی/g, "ي")
    .replace(/ک/g, "ك");
}

/**
 * تبدیل فارسی به فینگلیش (برای اسامی خاص در انگلیسی)
 */
function toFinglish(str) {
  if (!str) return "";
  const map = {
    آ: "A",
    ا: "a",
    ب: "b",
    پ: "p",
    ت: "t",
    ث: "s",
    ج: "j",
    چ: "ch",
    ح: "h",
    خ: "kh",
    د: "d",
    ذ: "z",
    ر: "r",
    ز: "z",
    ژ: "zh",
    س: "s",
    ش: "sh",
    ص: "s",
    ض: "z",
    ط: "t",
    ظ: "z",
    ع: "a",
    غ: "gh",
    ف: "f",
    ق: "gh",
    ک: "k",
    ك: "k",
    گ: "g",
    ل: "l",
    م: "m",
    ن: "n",
    و: "v",
    ه: "h",
    ی: "i",
    ي: "i",
    ئ: "i",
    ة: "h",
    أ: "a",
    إ: "e",
    ؤ: "o",
    " ": " ",
    "‌": "", // نیم‌فاصله
  };
  let result = "";
  for (const ch of str) {
    result += map[ch] || ch;
  }
  return result;
}

// ═══════════════════════════════════════════════════════════════════════════
// دیکشنری اصلی ترجمه عبارات
// ترتیب: بلندترین عبارات اول (Greedy Match)
// ═══════════════════════════════════════════════════════════════════════════
const TERM_DICTIONARY = [
  // ──────────────────────────────────────────────────────────────────────
  // ► بخش ۱: عبارات بسیار بلند (۴+ کلمه) — اولویت بالاترین
  // ──────────────────────────────────────────────────────────────────────
  {
    fa: "تست آب و گازی رو کار سپاهان",
    en: "Sepahan Water & Gas Test (Surface)",
    ar: "اختبار الماء والغاز سطحي سباهان",
  },
  {
    fa: "تست آب و گازی رو کار",
    en: "Water & Gas Test (Surface)",
    ar: "اختبار الماء والغاز سطحي",
  },
  {
    fa: "تست آب و گازی تو کار",
    en: "Water & Gas Test (Embedded)",
    ar: "اختبار الماء والغاز مدفون",
  },
  {
    fa: "بست رادیکالی 2 طرفه",
    en: "Bilateral Radical Clamp",
    ar: "مشبك راديكالي ثنائي الجانب",
  },
  {
    fa: "بست رادیکالی 1 طرفه",
    en: "Unilateral Radical Clamp",
    ar: "مشبك راديكالي أحادي الجانب",
  },
  {
    fa: "سیم خاردار حلقوی تبری",
    en: "Concertina Razor Wire (Tabari)",
    ar: "سلك شائك حلقي تبري",
  },
  {
    fa: "سیم خاردار حلقوی سوزنی",
    en: "Needle Concertina Barbed Wire",
    ar: "سلك شائك حلقي إبري",
  },
  {
    fa: "فولاد پارس سیستان",
    en: "Foolad Pars Sistan",
    ar: "فولاد بارس سيستان",
  },
  {
    fa: "پروفیل درب و پنجره",
    en: "Door & Window Profile",
    ar: "بروفيل أبواب ونوافذ",
  },
  {
    fa: "صنعت ماهان ذوب فلز",
    en: "Sanat Mahan Zoob Felz",
    ar: "صناعة ماهان ذوب فلز",
  },
  {
    fa: "فولاد اطلس گلستان",
    en: "Foolad Atlas Golestan",
    ar: "فولاد اطلس كلستان",
  },
  { fa: "تاراز چهارمحال", en: "Taraz Chaharmahal", ar: "تاراز جهارمحال" },
  {
    fa: "تیر حصار دوسرخم",
    en: "Double-Bend Fence Post",
    ar: "عمود سياج مزدوج الانحناء",
  },
  {
    fa: "تیر حصار دو سر خم",
    en: "Double-Bend Fence Post",
    ar: "عمود سياج مزدوج الانحناء",
  },
  {
    fa: "تیر حصار یک سر خم",
    en: "Single-Bend Fence Post",
    ar: "عمود سياج أحادي الانحناء",
  },
  {
    fa: "تیر حصار تک سرخم",
    en: "Single-Bend Fence Post",
    ar: "عمود سياج أحادي الانحناء",
  },
  {
    fa: "تیر حصار یک سرخم",
    en: "Single-Bend Fence Post",
    ar: "عمود سياج أحادي الانحناء",
  },
  { fa: "نورد سمنان", en: "Navard Semnan", ar: "نورد سمنان" },
  { fa: "صنعت ماهان", en: "Sanat Mahan", ar: "صناعة ماهان" },
  {
    fa: "فروسیلیکومنگنز",
    en: "Ferro-Silico-Manganese",
    ar: "فيروسيليكومنغنيز",
  },
  { fa: "فولاد خراسان", en: "Foolad Khorasan", ar: "فولاد خراسان" },

  // ──────────────────────────────────────────────────────────────────────
  // ► بخش ۲: عبارات ترکیبی بلند (۳ کلمه)
  // ──────────────────────────────────────────────────────────────────────
  { fa: "تست آب و گازی", en: "Water & Gas Test", ar: "اختبار الماء والغاز" },
  { fa: "سرمد ابرکوه", en: "Sarmad Abarkooh", ar: "سرمد ابركوه" },
  { fa: "خودرو شهرکرد", en: "Khodro Shahrekord", ar: "خودرو شهركرد" },
  { fa: "میلگرد آجدار", en: "Ribbed Rebar", ar: "حديد تسليح مضلع" },
  { fa: "میلگرد ساده", en: "Plain Rebar", ar: "حديد تسليح أملس" },
  { fa: "میلگرد کلاف", en: "Coiled Rebar", ar: "حديد تسليح ملفوف" },
  { fa: "میلگرد آلیاژی", en: "Alloy Rebar", ar: "حديد تسليح سبائكي" },
  { fa: "میلگرد بستر", en: "Bed / Ladder Rebar", ar: "حديد سلمي" },
  { fa: "میلگرد ترانس", en: "Trans Rebar", ar: "حديد ترانس" },
  { fa: "آهن اسفنجی", en: "Sponge Iron (DRI)", ar: "حديد إسفنجي" },
  { fa: "شمش فولادی", en: "Steel Ingot", ar: "سبيكة فولاذية" },
  { fa: "عرشه فولادی", en: "Steel Deck", ar: "سطح فولاذي" },
  { fa: "ورق گالوانیزه", en: "Galvanized Sheet", ar: "لوح مجلفن" },
  { fa: "ورق اسیدشویی", en: "Acid Washed Sheet", ar: "لوح معالج بالحمض" },
  {
    fa: "ورق روغنی",
    en: "Cold-Rolled (Oiled) Sheet",
    ar: "لوح مدلفن على البارد",
  },
  { fa: "ورق رنگی", en: "Color-Coated Sheet", ar: "لوح ملون" },
  { fa: "ورق سیاه", en: "Black Steel Sheet", ar: "لوح أسود" },
  { fa: "ورق آجدار", en: "Checkered Plate", ar: "لوح مخدد" },
  { fa: "ورق آلومینیوم", en: "Aluminum Sheet", ar: "لوح ألومنيوم" },
  { fa: "استنلس استیل", en: "Stainless Steel", ar: "ستانلس ستيل" },
  { fa: "لوله مبلی", en: "Furniture Pipe", ar: "أنبوب أثاث" },
  { fa: "لوله مانیسمان", en: "Seamless Pipe", ar: "أنبوب سيملس" },
  { fa: "لوله داربستی", en: "Scaffolding Pipe", ar: "أنبوب سقالات" },
  { fa: "لوله صنعتی", en: "Industrial Pipe", ar: "أنبوب صناعي" },
  { fa: "لوله گالوانیزه", en: "Galvanized Pipe", ar: "أنبوب مجلفن" },
  { fa: "لوله گاز", en: "Gas Pipe", ar: "أنبوب غاز" },
  { fa: "لوله اسپیرال", en: "Spiral Pipe", ar: "أنبوب حلزوني" },
  { fa: "لوله اسپریال", en: "Spiral Pipe", ar: "أنبوب حلزوني" },
  { fa: "جدار چاه", en: "Well Casing", ar: "غلاف بئر" },
  { fa: "لوله جدارچاه", en: "Well Casing Pipe", ar: "أنبوب غلاف بئر" },
  { fa: "لوله جدار چاه", en: "Well Casing Pipe", ar: "أنبوب غلاف بئر" },
  { fa: "قوطی مبلی", en: "Furniture Box Section", ar: "مقطع أثاث" },
  { fa: "قوطی ستونی", en: "Column Box Profile", ar: "مقطع عمودي" },
  { fa: "قوطی صنعتی", en: "Industrial Box Section", ar: "مقطع صناعي" },
  { fa: "پروفیل ساختمانی", en: "Structural Profile", ar: "بروفيل إنشائي" },
  { fa: "پروفیل گالوانیزه", en: "Galvanized Profile", ar: "بروفيل مجلفن" },
  { fa: "پروفیل طرحدار", en: "Patterned Profile", ar: "بروفيل منقوش" },
  { fa: "پروفیل طرح دار", en: "Patterned Profile", ar: "بروفيل منقوش" },
  { fa: "زد پرلین", en: "Z-Purlin", ar: "بروفيل Z" },
  { fa: "سی پرلین", en: "C-Purlin", ar: "بروفيل C" },
  { fa: "پروفیل استاد", en: "Stud Profile", ar: "بروفيل ستود" },
  { fa: "نبشی فولادی", en: "Steel Angle", ar: "زاوية فولاذية" },
  { fa: "ناودانی فولادی", en: "Steel Channel", ar: "قناة فولاذية" },
  { fa: "تسمه فولادی", en: "Steel Strap", ar: "شريط فولاذي" },
  { fa: "خرپا فولادی", en: "Steel Truss", ar: "جمالون فولاذي" },
  { fa: "توری حصاری", en: "Fence Mesh", ar: "شبكة سياج" },
  { fa: "توری فرنگی", en: "Hexagonal Mesh", ar: "شبكة سداسية" },
  { fa: "توری پرسی", en: "Crimped Wire Mesh", ar: "شبكة مضغوطة" },
  { fa: "توری مرغی", en: "Chicken Wire Mesh", ar: "شبكة دجاج" },
  { fa: "توری گابیون", en: "Gabion Mesh", ar: "شبكة جابيون" },
  { fa: "توری جوشی", en: "Welded Wire Mesh", ar: "شبكة ملحومة" },
  { fa: "سیم خاردار", en: "Barbed Wire", ar: "سلك شائك" },
  { fa: "سیم آرماتوربندی", en: "Binding Wire", ar: "سلك ربط" },
  { fa: "لانه زنبوری", en: "Honeycomb / Castellated", ar: "خلية النحل" },
  { fa: "شیت برشی", en: "Cut Sheet", ar: "لوح مقطوع" },
  { fa: "درب و پنجره", en: "Door & Window", ar: "أبواب ونوافذ" },
  { fa: "نوین متین", en: "Novin Matin", ar: "نوين متين" },
  { fa: "فولاد البرز", en: "Foolad Alborz", ar: "فولاد البرز" },
  { fa: "فولاد غرب", en: "Foolad Gharb", ar: "فولاد غرب" },
  { fa: "فولاد ابهر", en: "Foolad Abhar", ar: "فولاد ابهر" },
  { fa: "فولاد آلیاژی", en: "Alloy Steel", ar: "فولاذ سبائكي" },
  { fa: "فولاد بناب", en: "Foolad Bonab", ar: "فولاد بناب" },
  { fa: "فولاد اصفهان", en: "Foolad Isfahan", ar: "فولاد أصفهان" },
  { fa: "فولاد یزد", en: "Foolad Yazd", ar: "فولاد يزد" },
  { fa: "فولاد تبریز", en: "Foolad Tabriz", ar: "فولاد تبريز" },
  { fa: "فولاد اهواز", en: "Foolad Ahvaz", ar: "فولاد أهواز" },
  { fa: "فولاد کرمان", en: "Foolad Kerman", ar: "فولاد كرمان" },
  { fa: "فولاد آریا", en: "Foolad Aria", ar: "فولاد آريا" },
  { fa: "فولاد کویر", en: "Foolad Kavir", ar: "فولاد كوير" },
  { fa: "فولاد نطنز", en: "Foolad Natanz", ar: "فولاد نطنز" },
  { fa: "فولاد هرمزگان", en: "Foolad Hormozgan", ar: "فولاد هرمزكان" },
  { fa: "فولاد خوزستان", en: "Foolad Khuzestan", ar: "فولاد خوزستان" },
  { fa: "فولاد مبارکه", en: "Foolad Mobarakeh", ar: "فولاد مباركه" },
  { fa: "فولاد شاهرود", en: "Foolad Shahrood", ar: "فولاد شاهرود" },
  { fa: "فولاد قائم", en: "Foolad Ghaem", ar: "فولاد قائم" },
  { fa: "فولاد سپهر", en: "Foolad Sepehr", ar: "فولاد سبهر" },
  { fa: "ذوب آهن", en: "Zob Ahan", ar: "ذوب آهن" },
  { fa: "ذوب آهن اصفهان", en: "Zob Ahan Isfahan", ar: "ذوب آهن أصفهان" },
  { fa: "هفت الماس", en: "Haft Almas", ar: "هفت الماس" },
  { fa: "معراج سابق", en: "Meraj Sabegh", ar: "معراج سابق" },

  // ──────────────────────────────────────────────────────────────────────
  // ► بخش ۳: عبارات ترکیبی (۲ کلمه)
  // ──────────────────────────────────────────────────────────────────────
  { fa: "تیکمه داش", en: "Tikme Dash", ar: "تيكمه داش" },
  { fa: "تیکمه‌داش", en: "Tikme Dash", ar: "تيكمه داش" },
  { fa: "کوه پایه", en: "Kooh Paye", ar: "كوه بايه" },
  { fa: "کوهپایه", en: "Kooh Paye", ar: "كوه بايه" },
  { fa: "نیشابور", en: "Neyshabour", ar: "نيشابور" },
  { fa: "بردسیر کرمان", en: "Bardsir Kerman", ar: "بردسير كرمان" },
  { fa: "شاهین بناب", en: "Shahin Bonab", ar: "شاهين بناب" },
  { fa: "آناهیتا گیلان", en: "Anahita Gilan", ar: "آناهيتا كيلان" },
  { fa: "حسن رود", en: "Hasan Rud", ar: "حسن رود" },
  { fa: "امیرکبیر", en: "Amirkabir", ar: "أميركبير" },
  { fa: "قائم شهر", en: "Ghaem Shahr", ar: "قائم شهر" },
  { fa: "قائم‌شهر", en: "Ghaem Shahr", ar: "قائم شهر" },
  { fa: "پرشین فولاد", en: "Persian Foolad", ar: "برشين فولاد" },
  { fa: "سپاهان", en: "Sepahan", ar: "سباهان" },
  { fa: "کیان کاشان", en: "Kian Kashan", ar: "كيان كاشان" },
  { fa: "شیت برشی", en: "Cut Sheet", ar: "لوح مقطوع" },
  { fa: "دوخت هبلکس", en: "Heblex Stitch", ar: "خياطة هبلكس" },
  { fa: "ترانس پولیش", en: "Trans Polish", ar: "ترانس بوليش" },
  { fa: "فوق کشش", en: "Extra Deep Drawing", ar: "سحب عميق فائق" },
  { fa: "نیم کشش", en: "Semi Deep Drawing", ar: "سحب عميق نصفي" },
  { fa: "شش ضلعی", en: "Hexagonal", ar: "سداسي" },
  { fa: "شیار دار", en: "Grooved", ar: "محزز" },
  { fa: "شیاردار", en: "Grooved", ar: "محزز" },
  { fa: "فرم دار", en: "Formed / Shaped", ar: "مشكّل" },
  { fa: "فرمدار", en: "Formed / Shaped", ar: "مشكّل" },
  { fa: "فرم‌دار", en: "Formed / Shaped", ar: "مشكّل" },
  { fa: "عدم موجودی", en: "Out of Stock", ar: "غير متوفر" },
  { fa: "عدم تولید", en: "Out of Production", ar: "توقف الإنتاج" },
  { fa: "تماس بگیرید", en: "Call for Price", ar: "اتصل للسعر" },
  { fa: "در بازار", en: "In Market", ar: "في السوق" },
  { fa: "بنگاه تهران", en: "Tehran Warehouse", ar: "مستودع طهران" },
  { fa: "بنگاه اصفهان", en: "Isfahan Warehouse", ar: "مستودع أصفهان" },
  { fa: "درب کارخانه", en: "Ex-Factory", ar: "باب المصنع" },
  { fa: "کارخانه", en: "Factory", ar: "المصنع" },
  { fa: "بنگاه", en: "Warehouse", ar: "المستودع" },

  // ──────────────────────────────────────────────────────────────────────
  // ► بخش ۴: اسامی کارخانه‌ها و شهرها (تکی)
  // ──────────────────────────────────────────────────────────────────────
  { fa: "سیادن", en: "Siadan", ar: "سيادن" },
  { fa: "زاگرس", en: "Zagros", ar: "زاكرس" },
  { fa: "کیان", en: "Kian", ar: "كيان" },
  { fa: "آریان", en: "Arian", ar: "آريان" },
  { fa: "آریا", en: "Aria", ar: "آريا" },
  { fa: "ایرانیان", en: "Iranian", ar: "إيراني" },
  { fa: "هاش", en: "H-Beam (Hash)", ar: "كمرة H" },
  { fa: "سمنان", en: "Semnan", ar: "سمنان" },
  { fa: "میانه", en: "Mianeh", ar: "ميانه" },
  { fa: "اهواز", en: "Ahvaz", ar: "أهواز" },
  { fa: "تبریز", en: "Tabriz", ar: "تبريز" },
  { fa: "اصفهان", en: "Isfahan", ar: "أصفهان" },
  { fa: "تهران", en: "Tehran", ar: "طهران" },
  { fa: "مشهد", en: "Mashhad", ar: "مشهد" },
  { fa: "شیراز", en: "Shiraz", ar: "شيراز" },
  { fa: "کرمان", en: "Kerman", ar: "كرمان" },
  { fa: "یزد", en: "Yazd", ar: "يزد" },
  { fa: "قم", en: "Qom", ar: "قم" },
  { fa: "اراک", en: "Arak", ar: "أراك" },
  { fa: "ساوه", en: "Saveh", ar: "ساوه" },
  { fa: "قزوین", en: "Qazvin", ar: "قزوين" },
  { fa: "دامغان", en: "Damghan", ar: "دامغان" },
  { fa: "ابرکوه", en: "Abarkooh", ar: "أبركوه" },
  { fa: "بویین زهرا", en: "Boyin Zahra", ar: "بوين زهرا" },

  // ──────────────────────────────────────────────────────────────────────
  // ──────────────────────────────────────────────────────────────────────
  // ► بخش ۵: مواد اولیه و فنی
  // ──────────────────────────────────────────────────────────────────────
  {
    fa: "فروسیلیکومنگنز",
    en: "Ferro-Silico-Manganese",
    ar: "فيروسيليكومنغنيز",
  },
  {
    fa: "فروسیلیکو منگنز",
    en: "Ferro-Silico-Manganese",
    ar: "فيروسيليكومنغنيز",
  },
  { fa: "فروسیلیسیوم", en: "Ferro-Silicon", ar: "فيروسيليكون" },
  { fa: "فروسیلیس", en: "Ferro-Silicon", ar: "فيروسيليكون" },
  { fa: "فرومنگنز", en: "Ferro-Manganese", ar: "فيرومنغنيز" },
  { fa: "فروکروم", en: "Ferro-Chrome", ar: "فيروكروم" },
  { fa: "فرومولیبدن", en: "Ferro-Molybdenum", ar: "فيروموليبدن" },
  { fa: "فرووانادیوم", en: "Ferro-Vanadium", ar: "فيروفاناديوم" },
  { fa: "فروتنگستن", en: "Ferro-Tungsten", ar: "فيروتنغستن" },
  { fa: "فروتیتانیوم", en: "Ferro-Titanium", ar: "فيروتيتانيوم" },
  { fa: "فرونیوبیوم", en: "Ferro-Niobium", ar: "فيرونيوبيوم" },
  { fa: "فرو بور", en: "Ferro-Boron", ar: "فيروبورون" },
  { fa: "فروبور", en: "Ferro-Boron", ar: "فيروبورون" },
  { fa: "فروفسفر", en: "Ferro-Phosphorus", ar: "فيروفسفور" },
  { fa: "سیلیکومنگنز", en: "Silico-Manganese", ar: "سيليكومنغنيز" },
  { fa: "سیلیکو منگنز", en: "Silico-Manganese", ar: "سيليكومنغنيز" },
  { fa: "گرافیت", en: "Graphite", ar: "غرافيت" },
  { fa: "کک متالورژی", en: "Metallurgical Coke", ar: "كوك معدني" },
  { fa: "کک نفتی", en: "Petroleum Coke", ar: "كوك نفطي" },
  { fa: "کک سوزنی", en: "Needle Coke", ar: "كوك إبري" },
  { fa: "زغال سنگ", en: "Coal", ar: "فحم حجري" },
  { fa: "زغال‌سنگ", en: "Coal", ar: "فحم حجري" },
  { fa: "گندله", en: "Pellet", ar: "كريات حديد" },
  { fa: "کنسانتره", en: "Concentrate", ar: "مركّز" },
  { fa: "سنگ آهن", en: "Iron Ore", ar: "خام الحديد" },
  { fa: "سنگ‌آهن", en: "Iron Ore", ar: "خام الحديد" },
  { fa: "بوکسیت", en: "Bauxite", ar: "بوكسيت" },
  { fa: "آلومینا", en: "Alumina", ar: "ألومينا" },
  { fa: "بیلت", en: "Billet", ar: "بيليت" },
  { fa: "بیلت فولادی", en: "Steel Billet", ar: "بيليت فولاذي" },
  { fa: "بلوم", en: "Bloom", ar: "بلوم" },
  { fa: "اسلب", en: "Slab", ar: "سلاب" },
  { fa: "شمش", en: "Ingot", ar: "سبيكة" },
  { fa: "تختال", en: "Slab", ar: "سلاب" },

  // ──────────────────────────────────────────────────────────────────────
  // ► بخش ۶: انواع محصولات اصلی (تکی)
  // ──────────────────────────────────────────────────────────────────────
  { fa: "میلگرد", en: "Rebar", ar: "حديد تسليح" },
  { fa: "تیرآهن", en: "I-Beam", ar: "كمرة حديد" },
  { fa: "تیر آهن", en: "I-Beam", ar: "كمرة حديد" },
  { fa: "نبشی", en: "Angle", ar: "زاوية" },
  { fa: "ناودانی", en: "Channel", ar: "قناة" },
  { fa: "سپری", en: "T-Bar", ar: "مقطع T" },
  { fa: "تسمه", en: "Strap / Flat Bar", ar: "شريط" },
  { fa: "ورق", en: "Sheet / Plate", ar: "لوح" },
  { fa: "لوله", en: "Pipe / Tube", ar: "أنبوب" },
  { fa: "پروفیل", en: "Profile", ar: "بروفيل" },
  { fa: "قوطی", en: "Box Section", ar: "مقطع صندوقي" },
  { fa: "توری", en: "Mesh / Wire Mesh", ar: "شبكة" },
  { fa: "خرپا", en: "Truss", ar: "جمالون" },
  { fa: "خاموت", en: "Stirrup", ar: "كانة" },
  { fa: "رابیتس", en: "Ribbed Lath", ar: "رابيتس" },
  { fa: "سیم", en: "Wire", ar: "سلك" },
  { fa: "مفتول", en: "Wire Rod", ar: "سلك قضباني" },
  { fa: "کلاف", en: "Coil", ar: "لفة" },
  { fa: "صفحه", en: "Base Plate", ar: "صفيحة" },
  { fa: "ستون", en: "Column", ar: "عمود" },
  { fa: "صفحه ستون", en: "Column Base Plate", ar: "صفيحة عمود" },
  { fa: "بولت", en: "Bolt", ar: "مسمار" },
  { fa: "مهره", en: "Nut", ar: "صمولة" },
  { fa: "واشر", en: "Washer", ar: "حلقة" },
  { fa: "پیچ", en: "Screw", ar: "برغي" },
  { fa: "پرچ", en: "Rivet", ar: "مسمار برشام" },
  { fa: "گل میخ", en: "Stud / Nail", ar: "مسمار رأسي" },
  { fa: "گل‌میخ", en: "Stud / Nail", ar: "مسمار رأسي" },
  { fa: "الکترود", en: "Electrode", ar: "قطب كهربائي" },

  // ──────────────────────────────────────────────────────────────────────
  // ► بخش ۷: خواص و مشخصات فنی
  // ──────────────────────────────────────────────────────────────────────
  { fa: "آجدار", en: "Ribbed", ar: "مضلع" },
  { fa: "ساده", en: "Plain", ar: "أملس" },
  { fa: "آلیاژی", en: "Alloy", ar: "سبائكي" },
  { fa: "گالوانیزه", en: "Galvanized", ar: "مجلفن" },
  { fa: "اسیدشویی", en: "Acid Washed / Pickled", ar: "معالج بالحمض" },
  { fa: "روغنی", en: "Cold-Rolled / Oiled", ar: "مدلفن على البارد" },
  { fa: "رنگی", en: "Color-Coated", ar: "ملون" },
  { fa: "سیاه", en: "Black", ar: "أسود" },
  { fa: "پولیش", en: "Polished", ar: "مصقول" },
  { fa: "ترانس", en: "Trans / Transformer Grade", ar: "ترانس" },
  { fa: "کشش", en: "Deep Drawing", ar: "سحب عميق" },
  { fa: "فوق‌کشش", en: "Extra Deep Drawing", ar: "سحب عميق فائق" },
  { fa: "نیم‌کشش", en: "Semi Deep Drawing", ar: "سحب عميق نصفي" },
  { fa: "مات", en: "Matte", ar: "مطفي" },
  { fa: "براق", en: "Glossy / Bright", ar: "لامع" },
  { fa: "سرد", en: "Cold-Rolled", ar: "مدلفن على البارد" },
  { fa: "گرم", en: "Hot-Rolled", ar: "مدلفن على الساخن" },
  { fa: "نرمال", en: "Normal", ar: "عادي" },
  { fa: "سبک", en: "Light", ar: "خفيف" },
  { fa: "سنگین", en: "Heavy", ar: "ثقيل" },
  { fa: "معمولی", en: "Standard / Regular", ar: "عادي" },
  { fa: "فابریک", en: "Mill Finish", ar: "تشطيب المصنع" },
  { fa: "برشی", en: "Cut / Sheared", ar: "مقطوع" },
  { fa: "پابرش", en: "Foot-Cut", ar: "قطع قاعدي" },
  { fa: "فولادی", en: "Steel", ar: "فولاذي" },
  { fa: "دوخت", en: "Seam / Stitch", ar: "خياطة" },
  { fa: "بدون دوخت", en: "Seamless", ar: "بلا درز" },

  // ──────────────────────────────────────────────────────────────────────
  // ► بخش ۸: واحدها و ابعاد
  // ──────────────────────────────────────────────────────────────────────
  { fa: "شاخه", en: "Bar / Length", ar: "قضيب" },
  { fa: "کیلوگرم", en: "Kilogram", ar: "كيلوغرام" },
  { fa: "کیلو", en: "kg", ar: "كيلو" },
  { fa: "تن", en: "Ton", ar: "طن" },
  { fa: "متر", en: "Meter", ar: "متر" },
  { fa: "میلیمتر", en: "mm", ar: "مم" },
  { fa: "میلی‌متر", en: "mm", ar: "مم" },
  { fa: "سانتیمتر", en: "cm", ar: "سم" },
  { fa: "سانتی‌متر", en: "cm", ar: "سم" },
  { fa: "اینچ", en: "Inch", ar: "إنش" },
  { fa: "قطر", en: "Diameter", ar: "قطر" },
  { fa: "ضخامت", en: "Thickness", ar: "سماكة" },
  { fa: "عرض", en: "Width", ar: "عرض" },
  { fa: "طول", en: "Length", ar: "طول" },
  { fa: "ارتفاع", en: "Height", ar: "ارتفاع" },
  { fa: "بال", en: "Flange", ar: "شفة" },
  { fa: "جان", en: "Web", ar: "جسر" },
  { fa: "وزن", en: "Weight", ar: "وزن" },
  { fa: "سایز", en: "Size", ar: "مقاس" },
  { fa: "اندازه", en: "Size / Dimension", ar: "مقاس" },

  // ──────────────────────────────────────────────────────────────────────
  // ► بخش ۹: استانداردها و آنالیزها
  // ──────────────────────────────────────────────────────────────────────
  { fa: "آنالیز", en: "Grade / Analysis", ar: "تحليل" },

  // ──────────────────────────────────────────────────────────────────────
  // ► بخش ۱۰: عبارات قیمت و نوسان
  // ──────────────────────────────────────────────────────────────────────
  { fa: "قیمت", en: "Price", ar: "سعر" },
  { fa: "نوسان", en: "Fluctuation", ar: "تذبذب" },
  { fa: "افزایش", en: "Increase", ar: "ارتفاع" },
  { fa: "کاهش", en: "Decrease", ar: "انخفاض" },
  { fa: "ثابت", en: "Stable / Fixed", ar: "ثابت" },
  { fa: "بدون تغییر", en: "No Change", ar: "بدون تغيير" },
  { fa: "تغییر", en: "Change", ar: "تغيير" },
  { fa: "تومان", en: "Toman", ar: "تومان" },
  { fa: "ریال", en: "Rial", ar: "ريال" },

  // ──────────────────────────────────────────────────────────────────────
  // ► بخش ۱۱: تاریخ و زمان
  // ──────────────────────────────────────────────────────────────────────
  { fa: "امروز", en: "Today", ar: "اليوم" },
  { fa: "دیروز", en: "Yesterday", ar: "أمس" },
  { fa: "بروزرسانی", en: "Updated", ar: "تحديث" },
  { fa: "به‌روزرسانی", en: "Updated", ar: "تحديث" },
  { fa: "آخرین", en: "Latest", ar: "أحدث" },
  { fa: "تاریخ", en: "Date", ar: "تاريخ" },

  // ──────────────────────────────────────────────────────────────────────
  // ► بخش ۱۲: عبارات عمومی و بارگیری
  // ──────────────────────────────────────────────────────────────────────
  { fa: "بارگیری", en: "Loading / Delivery", ar: "تحميل" },
  { fa: "محل بارگیری", en: "Loading Location", ar: "موقع التحميل" },
  { fa: "محل تحویل", en: "Delivery Location", ar: "موقع التسليم" },
  { fa: "حالت", en: "Condition / State", ar: "حالة" },
  { fa: "نوع", en: "Type", ar: "نوع" },
  { fa: "واحد", en: "Unit", ar: "وحدة" },
  { fa: "استاندارد", en: "Standard", ar: "معيار" },
  { fa: "رده", en: "Grade / Class", ar: "رتبة" },
  { fa: "برند", en: "Brand", ar: "علامة تجارية" },
  { fa: "نام", en: "Name", ar: "اسم" },
  { fa: "محصول", en: "Product", ar: "منتج" },
  { fa: "موجود", en: "Available", ar: "متوفر" },
  { fa: "ناموجود", en: "Unavailable", ar: "غير متوفر" },
  { fa: "تا", en: "to / up to", ar: "إلى" },
  { fa: "از", en: "from", ar: "من" },
  { fa: "تک", en: "Single", ar: "مفرد" },
  { fa: "جفت", en: "Pair", ar: "زوج" },

  // ──────────────────────────────────────────────────────────────────────
  // ► بخش ۱۳: اسامی کارخانه‌ها — تکمیلی
  // ──────────────────────────────────────────────────────────────────────
  { fa: "ملایر", en: "Malayer", ar: "ملاير" },
  { fa: "کالوپ", en: "Calup", ar: "كالوب" },
  { fa: "الماس", en: "Almas", ar: "ألماس" },
  { fa: "پارس", en: "Pars", ar: "بارس" },
  { fa: "نیکان", en: "Nikan", ar: "نيكان" },
  { fa: "جهان", en: "Jahan", ar: "جهان" },
  { fa: "پردیس", en: "Pardis", ar: "برديس" },
  { fa: "آسیا", en: "Asia", ar: "آسيا" },
  { fa: "ماهان", en: "Mahan", ar: "ماهان" },
  { fa: "بوتیا", en: "Boutia", ar: "بوتيا" },
  { fa: "روهینا", en: "Rohina", ar: "روهينا" },
  { fa: "نصر", en: "Nasr", ar: "نصر" },
  { fa: "کاوه", en: "Kaveh", ar: "كاوه" },
  { fa: "اکسین", en: "Oxin", ar: "أوكسين" },
  { fa: "گیلان", en: "Gilan", ar: "كيلان" },
  { fa: "مازندران", en: "Mazandaran", ar: "مازندران" },
  { fa: "خوزستان", en: "Khuzestan", ar: "خوزستان" },
  { fa: "هرمزگان", en: "Hormozgan", ar: "هرمزكان" },
  { fa: "چهارمحال", en: "Chaharmahal", ar: "جهارمحال" },
  { fa: "بختیاری", en: "Bakhtiari", ar: "بختياري" },
  { fa: "لرستان", en: "Lorestan", ar: "لرستان" },
  { fa: "کردستان", en: "Kurdistan", ar: "كردستان" },
  { fa: "همدان", en: "Hamedan", ar: "همدان" },
  { fa: "زنجان", en: "Zanjan", ar: "زنجان" },
  { fa: "اردبیل", en: "Ardabil", ar: "أردبيل" },
  { fa: "بناب", en: "Bonab", ar: "بناب" },
  { fa: "خرمشهر", en: "Khorramshahr", ar: "خرمشهر" },
  { fa: "بردسیر", en: "Bardsir", ar: "بردسير" },
  { fa: "شاهین", en: "Shahin", ar: "شاهين" },
  { fa: "آناهیتا", en: "Anahita", ar: "آناهيتا" },
  { fa: "پرشین", en: "Persian", ar: "برشين" },
  { fa: "سیستان", en: "Sistan", ar: "سيستان" },
  { fa: "بلوچستان", en: "Baluchestan", ar: "بلوجستان" },

  // ──────────────────────────────────────────────────────────────────────
  // ► بخش ۱۴: اتصالات و یراق‌آلات
  // ──────────────────────────────────────────────────────────────────────
  { fa: "گیره", en: "Clamp / Grip", ar: "مشبك" },
  { fa: "قلاب", en: "Hook", ar: "خطاف" },
  { fa: "بست", en: "Clamp / Fastener", ar: "مثبّت" },
  { fa: "اسپیسر", en: "Spacer", ar: "فاصل" },
  { fa: "کاور", en: "Cover", ar: "غطاء" },
  { fa: "فلنج", en: "Flange", ar: "شفة" },
  { fa: "زانو", en: "Elbow", ar: "كوع" },
  { fa: "سه‌راهی", en: "Tee", ar: "تي" },
  { fa: "سه راهی", en: "Tee", ar: "تي" },
  { fa: "چهارراهی", en: "Cross", ar: "صليبة" },
  { fa: "چهار راهی", en: "Cross", ar: "صليبة" },
  { fa: "تبدیل", en: "Reducer", ar: "مخفّض" },
  { fa: "مغزی", en: "Nipple", ar: "وصلة" },
  { fa: "بوشن", en: "Bushing / Coupling", ar: "جلبة" },
  { fa: "شیر", en: "Valve", ar: "صمام" },
  { fa: "درپوش", en: "Cap / Plug", ar: "غطاء" },

  // ──────────────────────────────────────────────────────────────────────
  // ► بخش ۱۵: عبارات تکمیلی
  // ──────────────────────────────────────────────────────────────────────
  { fa: "ضد زنگ", en: "Stainless / Anti-Rust", ar: "مقاوم للصدأ" },
  { fa: "ضدزنگ", en: "Stainless / Anti-Rust", ar: "مقاوم للصدأ" },
  { fa: "مقاوم", en: "Resistant", ar: "مقاوم" },
  { fa: "حرارتی", en: "Thermal", ar: "حراري" },
  { fa: "ضد حرارت", en: "Heat-Resistant", ar: "مقاوم للحرارة" },
  { fa: "ضد سایش", en: "Wear-Resistant", ar: "مقاوم للتآكل" },
  { fa: "ضد اسید", en: "Acid-Resistant", ar: "مقاوم للحمض" },
  { fa: "مخصوص", en: "Special", ar: "خاص" },
  { fa: "صادراتی", en: "Export-Grade", ar: "للتصدير" },
  { fa: "داخلی", en: "Domestic", ar: "محلي" },
  { fa: "وارداتی", en: "Imported", ar: "مستورد" },
  { fa: "چینی", en: "Chinese", ar: "صيني" },
  { fa: "ترکیه", en: "Turkish", ar: "تركي" },
  { fa: "ترکیه‌ای", en: "Turkish", ar: "تركي" },
  { fa: "روسی", en: "Russian", ar: "روسي" },
  { fa: "اوکراینی", en: "Ukrainian", ar: "أوكراني" },
  { fa: "هندی", en: "Indian", ar: "هندي" },
];
// ═══════════════════════════════════════════════════════════════════════════
// پایان TERM_DICTIONARY
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// ► تابع اصلی ترجمه — الگومحور (Greedy Match)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * ترجمه یک عبارت فارسی به زبان مقصد
 * @param {string} text — متن فارسی ورودی
 * @param {"en"|"ar"} lang — زبان مقصد
 * @returns {string} — متن ترجمه‌شده
 */
function translateText(text, lang) {
  if (!text || typeof text !== "string") return text || "";
  if (lang === "fa") return text;

  let result = text.trim();

  // مرحله ۱: جایگزینی بلندترین عبارات اول (Greedy)
  for (const entry of TERM_DICTIONARY) {
    if (!entry.fa || !entry[lang]) continue;

    // ساخت regex با مرز کلمه فارسی
    const escaped = entry.fa.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(
      `(?:^|[\\s,،/\\-()])${escaped}(?=$|[\\s,،/\\-()])`,
      "g",
    );

    // بررسی ساده‌تر: اگر عبارت وجود دارد، جایگزین کن
    if (result.includes(entry.fa)) {
      result = result.split(entry.fa).join(entry[lang]);
    }
  }

  // مرحله ۲: اعداد فارسی → لاتین
  result = normalizeDigits(result);

  // مرحله ۳: اگر عربی بود، حروف باقیمانده فارسی را تبدیل کن
  if (lang === "ar") {
    result = persianToArabicChars(result);
  }

  return result.trim();
}

// ═══════════════════════════════════════════════════════════════════════════
// ► توابع صادراتی (Export Functions)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * ترجمه نام محصول
 * @param {string} name — نام فارسی محصول
 * @param {"fa"|"en"|"ar"} lang
 * @returns {string}
 */
export function translateProductName(name, lang) {
  if (!name) return "";
  if (lang === "fa") return name;
  return translateText(name, lang);
}

/**
 * ترجمه عنوان جدول / دسته‌بندی
 * @param {string} title — عنوان فارسی
 * @param {"fa"|"en"|"ar"} lang
 * @returns {string}
 */
export function translateTableName(title, lang) {
  if (!title) return "";
  if (lang === "fa") return title;
  return translateText(title, lang);
}

/**
 * ترجمه مقدار فیلد (قیمت، نوسان، تاریخ، ...)
 * @param {string} value — مقدار فارسی
 * @param {"fa"|"en"|"ar"} lang
 * @returns {string}
 */
export function translateFieldValue(value, lang) {
  if (!value || typeof value !== "string") return value || "";
  if (lang === "fa") return value;
  return translateText(value, lang);
}

/**
 * ترجمه نام هدر ستون
 * @param {string} header — نام فارسی هدر
 * @param {"fa"|"en"|"ar"} lang
 * @returns {string}
 */
export function translateColumnHeader(header, lang) {
  if (!header) return "";
  if (lang === "fa") return header;
  return translateText(header, lang);
}

/**
 * ترجمه مقدار نوسان
 * مقادیر عددی: فقط عدد برگردانده می‌شود
 * مقادیر متنی: ترجمه می‌شوند
 */
export function translateFluctuation(value, lang) {
  if (!value) return "";
  if (lang === "fa") return String(value);

  // اگر عدد خالص باشد
  const numStr = String(value).replace(/,/g, "");
  if (!isNaN(numStr) && numStr !== "") {
    return normalizeDigits(String(value));
  }

  return translateText(String(value), lang);
}
// ═══════════════════════════════════════════════════════════════════════════
// Dynamic Column Definitions for product tables
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Generate column definitions based on product data and language
 * @param {Array} columns - array of column objects from API
 * @param {"fa"|"en"|"ar"} lang - target language
 * @returns {Array} - translated column definitions
 */
export function getDynamicColumnDefinitions(columns, lang) {
  if (!columns || !Array.isArray(columns)) return [];

  return columns.map((col) => {
    const translatedHeader = translateColumnHeader(
      col.header || col.title || col.name || "",
      lang,
    );

    return {
      ...col,
      header: translatedHeader,
      title: translatedHeader,
      originalHeader: col.header || col.title || col.name || "",
      accessor: col.accessor || col.key || col.field || "",
      render:
        col.render ||
        ((value) => {
          if (value === null || value === undefined) return "-";
          return translateFieldValue(String(value), lang);
        }),
    };
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// ► نام نمایشی محصول (با اولویت extra_info)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * ساخت نام نمایشی محصول با اولویت extra_info
 * @param {Object} product - آبجکت محصول از API
 * @param {"fa"|"en"|"ar"} lang - زبان مقصد
 * @returns {string}
 */
// در productTranslator.js — تابع getProductDisplayName رو با این جایگزین کن:
function cleanCategoryTitle(title) {
  if (!title) return "";

  // حذف پیشوند‌های مزاحم
  let cleaned = title
    .replace(/^rebar\s*/i, "")
    .replace(/^size_/i, "")
    .replace(/^\d{4}-\d{2}-\d{2}T.*?_/i, "")
    .trim();

  // اگر فقط عدد مونده، تبدیل به "میلگرد سایز X"
  if (/^\d+$/.test(cleaned)) {
    return translateProductName(`میلگرد سایز ${cleaned}`, "fa");
  }

  return translateProductName(cleaned, "fa");
}
export function getProductDisplayName(product, lang = "fa") {
  if (!product) return "";

  // 1. اول از extra_info.name استفاده کن
  const extraName =
    product.extra_info?.name ||
    product.extra_info?.title ||
    product.extra_info?.productName ||
    product.extra_info?.["نام"] ||
    product.extra_info?.["نام محصول"];

  if (extraName) {
    // FIX: همیشه از cleanCategoryTitle عبور بده
    const cleaned = cleanCategoryTitle(extraName);
    return lang === "fa" ? cleaned : translateProductName(cleaned, lang);
  }

  // 2. اگر product.name اسلاگ نیست، ازش استفاده کن
  if (product.name && !looksLikeSlug(product.name)) {
    const cleaned = cleanCategoryTitle(product.name);
    return lang === "fa" ? cleaned : translateProductName(cleaned, lang);
  }

  // 3. اگر product.title داری
  if (product.title) {
    const cleaned = cleanCategoryTitle(product.title);
    return lang === "fa" ? cleaned : translateProductName(cleaned, lang);
  }

  // 4. آخرین راه: ساختن نام از extra_info fields
  const buildName = buildNameFromExtraInfo(product.extra_info, lang);
  if (buildName) return buildName;

  // 5. واقعاً هیچی نداریم
  const rawName = product.name || product.slug || "محصول";
  const cleaned = cleanCategoryTitle(rawName);
  return lang === "fa" ? cleaned : translateProductName(cleaned, lang);
}

function looksLikeSlug(text) {
  if (!text) return false;
  // اگه _ داره یا با size_ یا type_ شروع میشه یا عدد timestamp داره
  return (
    /^[a-z0-9_\s-]+$/i.test(text) && // اضافه کردن \s برای فاصله
    (text.includes("_") || text.includes("-")) &&
    /\d{4}/.test(text) // شامل سال یا timestamp
  );
}
// ─── تابع کمکی: ساخت نام از extra_info ───
function buildNameFromExtraInfo(extraInfo, lang) {
  if (!extraInfo || typeof extraInfo !== "object") return "";

  const parts = [];

  // نوع محصول
  const type =
    extraInfo["نوع"] ||
    extraInfo["type"] ||
    extraInfo["نوع میلگرد"] ||
    extraInfo["productType"];
  if (type) parts.push(type);

  // سایز
  const size =
    extraInfo["سایز"] ||
    extraInfo["size"] ||
    extraInfo["قطر"] ||
    extraInfo["diameter"];
  if (size) parts.push(size);

  // کارخانه
  const factory =
    extraInfo["کارخانه"] ||
    extraInfo["factory"] ||
    extraInfo["تولیدکننده"] ||
    extraInfo["brand"];
  if (factory) parts.push(factory);

  if (parts.length === 0) return "";

  const name = parts.join(" ");
  return lang === "fa" ? name : translateProductName(name, lang);
}

// ─── تابع کمکی: تمیز کردن اسلاگ ───
function cleanSlug(slug, lang) {
  if (!slug) return "";

  let cleaned = slug
    .replace(/_/g, " ")
    .replace(/\d{4}\s*\d{2}\s*\d{2}\s*\d{2}\s*\d{2}\s*\d{2}/g, "") // حذف timestamp
    .replace(/\s+/g, " ")
    .trim();

  // حذف "size " از اول
  cleaned = cleaned.replace(/^size\s+/i, "");

  // capitalize
  cleaned = cleaned
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return lang === "fa" ? cleaned : translateProductName(cleaned, lang);
}

// ═══════════════════════════════════════════════════════════════════════════
// ► صادرات پیش‌فرض
// ═══════════════════════════════════════════
export default {
  translateProductName,
  translateTableName,
  translateFieldValue,
  translateColumnHeader,
  translateFluctuation,
  getDynamicColumnDefinitions,
  getProductDisplayName, // ← اضافه شد
};
