// ═══════════════════════════════════════════════════════════════════
// C:\Users\ameri\Desktop\foolad\client\src\pages\public\QuoteRequest.jsx
// ═══════════════════════════════════════════════════════════════════
// 🔥  نسخه حرفه‌ای — کتگوری‌بندی آکاردئونی + جستجوی پیشرفته + فیلتر داینامیک
// ═══════════════════════════════════════════════════════════════════

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import client from "../../api/axios";
import {
  Search,
  Filter,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  Send,
  Loader2,
  User,
  Phone,
  Mail,
  Building2,
  MapPin,
  MessageSquare,
  FileText,
  Package,
  AlertCircle,
  X,
  ListFilter,
  SlidersHorizontal,
  Tag,
  Hash,
  Layers,
  FolderOpen,
  FolderClosed,
  CircleDot,
  RotateCcw,
  BadgeCheck,
  ArrowUpDown,
} from "lucide-react";
// خط import بالای فایل — اضافه کن getProductDisplayName
import {
  translateProductName,
  translateFieldValue,
  getDynamicColumnDefinitions,
  getProductDisplayName,
} from "../../utils/productTranslator";
/* ═══════════════════════════════════════════════════════════════════
   ■  ترجمه‌ها  (سه‌زبانه: فارسی / انگلیسی / عربی)
   ═══════════════════════════════════════════════════════════════════ */
const txt = (obj, lang) => obj?.[lang] || obj?.fa || "";

const T = {
  // ── Hero ──
  heroTitle: {
    fa: "درخواست استعلام قیمت",
    en: "Request for Quotation",
    ar: "طلب عرض سعر",
  },
  heroSubtitle: {
    fa: "محصولات مورد نظر خود را انتخاب کنید و درخواست قیمت ارسال نمایید",
    en: "Select your desired products and submit a price inquiry",
    ar: "اختر المنتجات المطلوبة وأرسل طلب السعر",
  },

  // ── Steps ──
  step1: { fa: "انتخاب محصولات", en: "Select Products", ar: "اختيار المنتجات" },
  step2: { fa: "اطلاعات شما", en: "Your Info", ar: "معلوماتك" },
  step3: { fa: "بازبینی و ارسال", en: "Review & Submit", ar: "مراجعة وإرسال" },

  // ── Sidebar ──
  categories: { fa: "دسته‌بندی‌ها", en: "Categories", ar: "التصنيفات" },
  allProducts: { fa: "همه محصولات", en: "All Products", ar: "جميع المنتجات" },
  searchCategories: {
    fa: "جستجو در دسته‌بندی‌ها...",
    en: "Search categories...",
    ar: "البحث في التصنيفات...",
  },
  productCount: { fa: "محصول", en: "products", ar: "منتج" },

  // ── Filters & Search ──
  searchPlaceholder: {
    fa: "جستجوی نام، کارخانه، سایز، گرید...",
    en: "Search name, factory, size, grade...",
    ar: "البحث بالاسم، المصنع، الحجم...",
  },
  filters: { fa: "فیلترها", en: "Filters", ar: "الفلاتر" },
  activeFilters: { fa: "فیلتر فعال", en: "active filter(s)", ar: "فلتر نشط" },
  clearAllFilters: {
    fa: "حذف همه فیلترها",
    en: "Clear all filters",
    ar: "مسح جميع الفلاتر",
  },
  allFactories: {
    fa: "همه کارخانه‌ها",
    en: "All Factories",
    ar: "جميع المصانع",
  },
  allSizes: { fa: "همه سایزها", en: "All Sizes", ar: "جميع الأحجام" },
  allThicknesses: {
    fa: "همه ضخامت‌ها",
    en: "All Thicknesses",
    ar: "جميع السماكات",
  },
  allGrades: { fa: "همه گریدها", en: "All Grades", ar: "جميع الدرجات" },
  allStandards: {
    fa: "همه استانداردها",
    en: "All Standards",
    ar: "جميع المعايير",
  },
  factory: { fa: "کارخانه", en: "Factory", ar: "المصنع" },
  size: { fa: "سایز", en: "Size", ar: "الحجم" },
  thickness: { fa: "ضخامت", en: "Thickness", ar: "السماكة" },
  grade: { fa: "گرید", en: "Grade", ar: "الدرجة" },
  standard: { fa: "استاندارد", en: "Standard", ar: "المعيار" },

  // ── Table ──
  thSelect: { fa: "انتخاب", en: "Select", ar: "اختيار" },
  thProductName: { fa: "نام محصول", en: "Product Name", ar: "اسم المنتج" },
  thFactory: { fa: "کارخانه", en: "Factory", ar: "المصنع" },
  thSize: { fa: "سایز", en: "Size", ar: "الحجم" },
  thThickness: { fa: "ضخامت", en: "Thickness", ar: "السماكة" },
  thStandard: { fa: "استاندارد", en: "Standard", ar: "المعيار" },
  thUnit: { fa: "واحد", en: "Unit", ar: "الوحدة" },
  thPrice: { fa: "قیمت (تومان)", en: "Price (Toman)", ar: "السعر (تومان)" },
  kilogram: { fa: "کیلوگرم", en: "Kilogram", ar: "كيلوغرام" },
  contactForPrice: { fa: "تماس بگیرید", en: "Contact Us", ar: "اتصل بنا" },

  // ── Products ──
  loadingProducts: {
    fa: "در حال بارگذاری محصولات...",
    en: "Loading products...",
    ar: "جاري تحميل المنتجات...",
  },
  noProductFound: {
    fa: "محصولی یافت نشد",
    en: "No products found",
    ar: "لم يتم العثور على منتجات",
  },
  noProductHint: {
    fa: "لطفاً دسته‌بندی دیگری انتخاب کنید یا فیلترها را تغییر دهید",
    en: "Please select another category or change filters",
    ar: "يرجى اختيار تصنيف آخر أو تغيير الفلاتر",
  },
  showingResults: { fa: "نمایش", en: "Showing", ar: "عرض" },
  ofTotal: { fa: "از", en: "of", ar: "من" },
  results: { fa: "نتیجه", en: "results", ar: "نتيجة" },

  // ── Pagination ──
  prevPage: { fa: "قبلی", en: "Previous", ar: "السابق" },
  nextPage: { fa: "بعدی", en: "Next", ar: "التالي" },
  pageOf: { fa: "صفحه", en: "Page", ar: "صفحة" },
  of: { fa: "از", en: "of", ar: "من" },

  // ── Selection / Cart ──
  selectedProducts: {
    fa: "محصولات انتخاب‌شده",
    en: "Selected Products",
    ar: "المنتجات المختارة",
  },
  selectedItemsCount: { fa: "آیتم", en: "item(s)", ar: "عنصر" },
  clearSelection: { fa: "پاک کردن همه", en: "Clear All", ar: "مسح الكل" },
  continueBuyer: {
    fa: "ادامه — اطلاعات خریدار",
    en: "Continue — Buyer Info",
    ar: "متابعة — معلومات المشتري",
  },
  unitPrice: { fa: "قیمت واحد", en: "Unit Price", ar: "سعر الوحدة" },
  itemNotePlaceholder: {
    fa: "یادداشت برای این محصول (اختیاری)...",
    en: "Note for this product (optional)...",
    ar: "ملاحظة لهذا المنتج (اختياري)...",
  },

  // ── Step 2: Buyer Info ──
  yourInfo: { fa: "اطلاعات شما", en: "Your Information", ar: "معلوماتك" },
  fullName: { fa: "نام و نام خانوادگی", en: "Full Name", ar: "الاسم الكامل" },
  fullNamePlaceholder: {
    fa: "نام کامل خود را وارد کنید",
    en: "Enter your full name",
    ar: "أدخل اسمك الكامل",
  },
  phoneNumber: { fa: "شماره تماس", en: "Phone Number", ar: "رقم الهاتف" },
  emailOptional: {
    fa: "ایمیل (اختیاری)",
    en: "Email (Optional)",
    ar: "البريد الإلكتروني (اختياري)",
  },
  companyOptional: {
    fa: "شرکت (اختیاری)",
    en: "Company (Optional)",
    ar: "الشركة (اختياري)",
  },
  companyPlaceholder: { fa: "نام شرکت", en: "Company name", ar: "اسم الشركة" },
  cityOptional: {
    fa: "شهر (اختیاری)",
    en: "City (Optional)",
    ar: "المدينة (اختياري)",
  },
  cityPlaceholder: {
    fa: "شهر محل تحویل",
    en: "Delivery city",
    ar: "مدينة التسليم",
  },
  noteLabel: { fa: "یادداشت کلی", en: "General Note", ar: "ملاحظة عامة" },
  notePlaceholder: {
    fa: "توضیحات یا درخواست خاصی دارید؟",
    en: "Any special requests or notes?",
    ar: "هل لديك أي طلبات أو ملاحظات خاصة؟",
  },

  // ── Step 3: Review ──
  reviewAndSubmit: {
    fa: "بازبینی و ارسال نهایی",
    en: "Review & Submit",
    ar: "مراجعة وإرسال نهائي",
  },
  edit: { fa: "ویرایش", en: "Edit", ar: "تعديل" },
  name: { fa: "نام", en: "Name", ar: "الاسم" },
  phone: { fa: "تلفن", en: "Phone", ar: "الهاتف" },
  email: { fa: "ایمیل", en: "Email", ar: "البريد" },
  company: { fa: "شرکت", en: "Company", ar: "الشركة" },
  city: { fa: "شهر", en: "City", ar: "المدينة" },
  note: { fa: "یادداشت", en: "Note", ar: "ملاحظة" },
  notice: { fa: "توجه:", en: "Notice:", ar: "ملاحظة:" },
  priceNotice: {
    fa: "قیمت‌های نمایش‌داده‌شده بر اساس آخرین به‌روزرسانی بازار هستند. قیمت نهایی پس از بررسی کارشناسان ما اعلام خواهد شد.",
    en: "Displayed prices are based on the latest market update. Final prices will be confirmed by our experts.",
    ar: "الأسعار المعروضة بناءً على آخر تحديث للسوق. سيتم تأكيد الأسعار النهائية من قبل خبرائنا.",
  },

  // ── Actions ──
  back: { fa: "بازگشت", en: "Back", ar: "رجوع" },
  finalReview: {
    fa: "بازبینی نهایی",
    en: "Final Review",
    ar: "المراجعة النهائية",
  },
  submitting: {
    fa: "در حال ارسال...",
    en: "Submitting...",
    ar: "جاري الإرسال...",
  },
  submitQuote: { fa: "ارسال درخواست", en: "Submit Request", ar: "إرسال الطلب" },

  // ── Validation ──
  nameRequired: {
    fa: "لطفاً نام خود را وارد کنید",
    en: "Please enter your name",
    ar: "يرجى إدخال اسمك",
  },
  phoneRequired: {
    fa: "لطفاً شماره تماس را وارد کنید",
    en: "Please enter your phone number",
    ar: "يرجى إدخال رقم الهاتف",
  },

  // ── Success ──
  successTitle: {
    fa: "درخواست شما با موفقیت ثبت شد!",
    en: "Your request has been submitted successfully!",
    ar: "تم تقديم طلبك بنجاح!",
  },
  successSubtitle: {
    fa: "کارشناسان ما به‌زودی با شما تماس خواهند گرفت",
    en: "Our experts will contact you soon",
    ar: "سيتواصل معك خبراؤنا قريباً",
  },
  trackNumber: { fa: "شماره پیگیری", en: "Tracking Number", ar: "رقم التتبع" },
  backToHome: {
    fa: "بازگشت به صفحه اصلی",
    en: "Back to Home",
    ar: "العودة إلى الصفحة الرئيسية",
  },
  newRequest: { fa: "درخواست جدید", en: "New Request", ar: "طلب جديد" },
};

/* ═══════════════════════════════════════════════════════════════════
   ■  ترجمه نام محصول / فیلد  (فارسی ↔ انگلیسی ↔ عربی)
   ═══════════════════════════════════════════════════════════════════ */

/* ═══════════════════════════════════════════════════════════════════
   ■  قیمت
   ═══════════════════════════════════════════════════════════════════ */
const getEffectivePrice = (product) => {
  if (!product) return 0;
  if (product.priceOverride != null && product.priceOverride > 0)
    return product.priceOverride;
  return product.price || 0;
};

const formatPrice = (price) => {
  if (!price || price <= 0)
    return STEEL_DICT["تماس بگیرید"]?.en || "تماس بگیرید";
  return Number(price).toLocaleString("fa-IR") + " تومان";
};

/* ═══════════════════════════════════════════════════════════════════
   ■  گروه‌بندی هوشمند کتگوری‌ها
   ═══════════════════════════════════════════════════════════════════ */
const CATEGORY_GROUPS_CONFIG = [
  {
    key: "rebar",
    label: { fa: "میلگرد", en: "Rebar", ar: "حديد التسليح" },
    icon: "🔩",
    matchLevel1: ["میلگرد"],
    matchSlugPrefix: ["rebar"],
  },
  {
    key: "beam",
    label: { fa: "تیرآهن", en: "Steel Beam", ar: "عارضة فولاذية" },
    icon: "🏗️",
    matchLevel1: ["تیرآهن"],
    matchSlugPrefix: ["beam", "ipe", "h-beam", "honeycomb"],
  },
  {
    key: "sheet",
    label: { fa: "ورق", en: "Steel Sheet", ar: "صفائح فولاذية" },
    icon: "📄",
    matchLevel1: ["ورق"],
    matchSlugPrefix: [
      "sheet",
      "black-sheet",
      "oiled-sheet",
      "galvanized-sheet",
      "acid",
      "deck",
      "corrugated",
      "colored-sheet",
      "aluminum-sheet",
      "stainless-sheet",
      "st52",
      "steel-belt",
    ],
  },
  {
    key: "pipe",
    label: { fa: "لوله", en: "Steel Pipe", ar: "أنابيب فولاذية" },
    icon: "🔧",
    matchLevel1: ["لوله"],
    matchSlugPrefix: [
      "pipe",
      "furniture-pipe",
      "casing",
      "seamless",
      "galvanized-pipe",
      "scaffold",
      "industrial-pipe",
      "gas-pipe",
      "spiral",
    ],
  },
  {
    key: "profile",
    label: { fa: "قوطی و پروفیل", en: "Box & Profile", ar: "بروفيل وعلبة" },
    icon: "📐",
    matchLevel1: ["پروفیل", "قوطی"],
    matchSlugPrefix: [
      "profile",
      "furniture-profile",
      "galvanized-profile",
      "column",
      "z-profile",
      "c-profile",
      "flashing",
      "door-window",
      "industrial-profile",
      "pattern",
      "stud-profile",
    ],
  },
  {
    key: "angle",
    label: { fa: "نبشی و ناودانی", en: "Angle & Channel", ar: "زاوية وقناة" },
    icon: "📏",
    matchLevel1: ["نبشی", "ناودانی", "سپری"],
    matchSlugPrefix: [
      "angle",
      "channel",
      "t-bar",
      "steel-angle",
      "steel-channel",
      "steel-stud",
    ],
  },
  {
    key: "wire",
    label: { fa: "توری و سیم", en: "Wire & Mesh", ar: "شبكة وأسلاك" },
    icon: "🕸️",
    matchLevel1: ["توری", "سیم"],
    matchSlugPrefix: [
      "wire",
      "mesh",
      "barbed",
      "fence",
      "binding",
      "truss",
      "zigzag",
      "gabion",
      "welded",
      "crimped",
      "chicken",
      "hexagonal",
    ],
  },
  {
    key: "ingot",
    label: {
      fa: "شمش و مواد اولیه",
      en: "Ingot & Raw Materials",
      ar: "سبائك ومواد خام",
    },
    icon: "🧱",
    matchLevel1: ["شمش", "مواد اولیه"],
    matchSlugPrefix: [
      "ingot",
      "steel-ingot",
      "alloy-ingot",
      "billet",
      "bloom",
      "slab",
      "sponge",
      "ferro",
      "scrap",
      "raw",
    ],
  },
];

const groupCategoriesFromAPI = (apiCategories) => {
  const groups = CATEGORY_GROUPS_CONFIG.map((gc) => ({
    ...gc,
    items: [],
  }));

  const ungrouped = [];

  apiCategories.forEach((cat) => {
    const rawTitle = cat.title || cat.name || cat.categoryName || "";
    const rawName = cat.name || cat.title || "";
    const rawCategoryName = cat.categoryName || cat.name || cat.title || "";

    const cleanedCat = {
      ...cat,
      title: cleanCategoryTitle(rawTitle),
      name: cleanCategoryTitle(rawName),
      categoryName: cleanCategoryTitle(rawCategoryName),
    };

    const slug = cat.categorySlug || cat.slug || "";
    const level1 = cat.level1 || "";
    let matched = false;

    for (const group of groups) {
      if (
        group.matchLevel1 &&
        group.matchLevel1.length > 0 &&
        group.matchLevel1.some((m) => level1.includes(m))
      ) {
        group.items.push(cleanedCat);
        matched = true;
        break;
      }
    }

    if (!matched) {
      for (const group of groups) {
        if (
          group.matchSlugPrefix &&
          group.matchSlugPrefix.length > 0 &&
          group.matchSlugPrefix.some(
            (prefix) => slug.startsWith(prefix) || slug.includes(prefix),
          )
        ) {
          group.items.push(cleanedCat);
          matched = true;
          break;
        }
      }
    }

    if (!matched) {
      ungrouped.push(cleanedCat);
    }
  });

  if (ungrouped.length > 0) {
    groups.push({
      key: "other",
      label: { fa: "سایر", en: "Other", ar: "أخرى" },
      icon: "📦",
      matchLevel1: [],
      matchSlugPrefix: [],
      items: ungrouped,
    });
  }

  return groups.filter((g) => g.items.length > 0);
};

/* ═══════════════════════════════════════════════════════════════════
   ■  useDebounce hook
   ═══════════════════════════════════════════════════════════════════ */
function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debounced;
}
// ── پاکسازی عنوان کتگوری از پسوند نام فایل JSON ──

// ── پاکسازی عنوان کتگوری از پسوند نام فایل JSON ──
// ── پاکسازی عنوان کتگوری از پسوند نام فایل JSON ──
// ── پاکسازی و ترجمه عنوان کتگوری ──
function cleanCategoryTitle(title) {
  if (!title) return "";

  // حذف تاریخ و زمان
  let clean = title.replace(
    /_?\d{4}\s?\d{2}\s?\d{2}[_\s]?\d{2}\s?\d{2}.*$/,
    "",
  );

  // تبدیل _ به فاصله
  clean = clean.replace(/_/g, " ").trim();

  // حذف "size " از اول
  if (clean.toLowerCase().startsWith("size ")) {
    clean = clean.substring(5).trim();
  }

  // ترجمه به فارسی
  return translateProductName(clean, "fa");
}

// ── دیکشنری ترجمه نام محصولات / کتگوری‌ها ──
const PRODUCT_NAME_TRANSLATIONS = {
  // میلگرد
  "rebar 8": { fa: "میلگرد سایز ۸", en: "Rebar Size 8", ar: "حديد مقاس ٨" },
  "rebar 10": { fa: "میلگرد سایز ۱۰", en: "Rebar Size 10", ar: "حديد مقاس ١٠" },
  "rebar 12": { fa: "میلگرد سایز ۱۲", en: "Rebar Size 12", ar: "حديد مقاس ١٢" },
  "rebar 14": { fa: "میلگرد سایز ۱۴", en: "Rebar Size 14", ar: "حديد مقاس ١٤" },
  "rebar 16": { fa: "میلگرد سایز ۱۶", en: "Rebar Size 16", ar: "حديد مقاس ١٦" },
  "rebar 18": { fa: "میلگرد سایز ۱۸", en: "Rebar Size 18", ar: "حديد مقاس ١٨" },
  "rebar 20": { fa: "میلگرد سایز ۲۰", en: "Rebar Size 20", ar: "حديد مقاس ٢٠" },
  "rebar 22": { fa: "میلگرد سایز ۲۲", en: "Rebar Size 22", ar: "حديد مقاس ٢٢" },
  "rebar 24": { fa: "میلگرد سایز ۲۴", en: "Rebar Size 24", ar: "حديد مقاس ٢٤" },
  "rebar 25": { fa: "میلگرد سایز ۲۵", en: "Rebar Size 25", ar: "حديد مقاس ٢٥" },
  "rebar 26": { fa: "میلگرد سایز ۲۶", en: "Rebar Size 26", ar: "حديد مقاس ٢٦" },
  "rebar 28": { fa: "میلگرد سایز ۲۸", en: "Rebar Size 28", ar: "حديد مقاس ٢٨" },
  "rebar 30": { fa: "میلگرد سایز ۳۰", en: "Rebar Size 30", ar: "حديد مقاس ٣٠" },
  "rebar 32": { fa: "میلگرد سایز ۳۲", en: "Rebar Size 32", ar: "حديد مقاس ٣٢" },
  "rebar 34": { fa: "میلگرد سایز ۳۴", en: "Rebar Size 34", ar: "حديد مقاس ٣٤" },
  "rebar 36": { fa: "میلگرد سایز ۳۶", en: "Rebar Size 36", ar: "حديد مقاس ٣٦" },
  "rebar 38": { fa: "میلگرد سایز ۳۸", en: "Rebar Size 38", ar: "حديد مقاس ٣٨" },
  "rebar 40": { fa: "میلگرد سایز ۴۰", en: "Rebar Size 40", ar: "حديد مقاس ٤٠" },
  "rebar 50": { fa: "میلگرد سایز ۵۰", en: "Rebar Size 50", ar: "حديد مقاس ٥٠" },

  // خاموت
  khamoot: { fa: "خاموت", en: "Stirrup", ar: "كانة" },
  "khamoot 4": { fa: "خاموت سایز ۴", en: "Stirrup Size 4", ar: "كانة مقاس ٤" },
  "khamoot 6": { fa: "خاموت سایز ۶", en: "Stirrup Size 6", ar: "كانة مقاس ٦" },
  "khamoot 8": { fa: "خاموت سایز ۸", en: "Stirrup Size 8", ar: "كانة مقاس ٨" },
  "khamoot 10": {
    fa: "خاموت سایز ۱۰",
    en: "Stirrup Size 10",
    ar: "كانة مقاس ١٠",
  },

  // تیرآهن
  girder: { fa: "تیرآهن", en: "Beam/Girder", ar: "جسر" },
  beam: { fa: "تیرآهن", en: "Beam", ar: "جسر" },

  // ناودانی
  channel: { fa: "ناودانی", en: "Channel", ar: "قناة" },

  // نبشی
  angle: { fa: "نبشی", en: "Angle", ar: "زاوية" },

  // لوله
  pipe: { fa: "لوله", en: "Pipe", ar: "أنبوب" },
  tube: { fa: "لوله", en: "Tube", ar: "أنبوب" },

  // ورق
  sheet: { fa: "ورق", en: "Sheet", ar: "صفيحة" },
  plate: { fa: "ورق", en: "Plate", ar: "لوحة" },

  // پروفیل
  profile: { fa: "پروفیل", en: "Profile", ar: "بروفيل" },

  // سیم
  wire: { fa: "سیم", en: "Wire", ar: "سلك" },

  // مش
  mesh: { fa: "مش", en: "Mesh", ar: "شبكة" },
};

/**
 * پاکسازی + ترجمه نام محصول/کتگوری
 * اول clean می‌کنه، بعد اگه ترجمه داشت برمی‌گردونه، وگرنه fallback هوشمند
 */

// ── تبدیل اعداد به فارسی ──
function toPersianDigits(str) {
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
  return String(str).replace(/\d/g, (d) => persianDigits[parseInt(d)]);
}

// ── تبدیل اعداد به عربی ──
function toArabicDigits(str) {
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  return String(str).replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
}

/* ═══════════════════════════════════════════════════════════════════
   ■  CategorySidebar Component — آکاردئونی حرفه‌ای
   ═══════════════════════════════════════════════════════════════════ */
function CategorySidebar({
  groups,
  selectedCategory,
  onSelectCategory,
  language,
  totalProducts,
}) {
  console.log("🟢 CategorySidebar groups:", groups);

  const isRTL = language === "fa" || language === "ar";
  const [expandedGroups, setExpandedGroups] = useState({});
  const [searchTerm, setSearchTerm] = useState("");

  // Auto-expand the group that contains the selected category
  useEffect(() => {
    if (selectedCategory) {
      for (const group of groups) {
        const found = group.items.some(
          (item) => (item.categorySlug || item.slug) === selectedCategory,
        );
        if (found) {
          setExpandedGroups((prev) => ({ ...prev, [group.key]: true }));
          break;
        }
      }
    }
  }, [selectedCategory, groups]);

  const toggleGroup = (key) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Filter groups/items by search
  const filteredGroups = useMemo(() => {
    if (!searchTerm.trim()) return groups;
    const term = searchTerm.trim().toLowerCase();
    return groups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => {
          const title = (item.title || "").toLowerCase();
          const slug = (item.categorySlug || item.slug || "").toLowerCase();
          const l2 = (item.level2 || "").toLowerCase();
          return (
            title.includes(term) || slug.includes(term) || l2.includes(term)
          );
        }),
      }))
      .filter(
        (group) =>
          group.items.length > 0 ||
          txt(group.label, language).toLowerCase().includes(term),
      );
  }, [groups, searchTerm, language]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#1F4788] to-[#2E5FA0] px-4 py-4">
        <div className="flex items-center gap-2 text-white mb-3">
          <Layers className="w-5 h-5" />
          <h3 className="font-black text-base">
            {txt(T.categories, language)}
          </h3>
        </div>
        {/* Search in categories */}
        <div className="relative">
          <Search
            className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-white/50 ${isRTL ? "right-3" : "left-3"}`}
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={txt(T.searchCategories, language)}
            className={`w-full bg-white/15 backdrop-blur-sm text-white placeholder-white/50 text-sm rounded-xl py-2.5 ${isRTL ? "pr-9 pl-3" : "pl-9 pr-3"} border border-white/20 focus:outline-none focus:border-white/40 transition-all`}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className={`absolute top-1/2 -translate-y-1/2 text-white/50 hover:text-white ${isRTL ? "left-3" : "right-3"}`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* All Products Button */}
      <button
        onClick={() => onSelectCategory(null)}
        className={`w-full flex items-center justify-between px-4 py-3.5 text-sm font-bold transition-all border-b border-slate-100 ${
          !selectedCategory
            ? "bg-blue-50 text-[#1F4788] border-l-4 border-l-[#1F4788]"
            : "text-slate-600 hover:bg-slate-50"
        }`}
      >
        <span className="flex items-center gap-2">
          <Package className="w-4 h-4" />
          {txt(T.allProducts, language)}
        </span>
        {totalProducts > 0 && (
          <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
            {totalProducts.toLocaleString("fa-IR")}
          </span>
        )}
      </button>

      {/* Accordion Groups */}
      <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
        {filteredGroups.map((group) => {
          const isExpanded = expandedGroups[group.key] || false;
          const groupTotalCount = group.items.reduce(
            (sum, item) => sum + (item.productCount || item.count || 0),
            0,
          );
          const hasSelectedChild = group.items.some(
            (item) => (item.categorySlug || item.slug) === selectedCategory,
          );

          return (
            <div
              key={group.key}
              className="border-b border-slate-100 last:border-b-0"
            >
              {/* Group Header */}
              <button
                onClick={() => toggleGroup(group.key)}
                className={`w-full flex items-center justify-between px-4 py-3 text-sm font-black transition-all hover:bg-slate-50 ${
                  hasSelectedChild
                    ? "bg-blue-50/50 text-[#1F4788]"
                    : "text-slate-700"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="text-lg">{group.icon}</span>
                  <span>{txt(group.label, language)}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-medium">
                    {groupTotalCount > 0 &&
                      groupTotalCount.toLocaleString("fa-IR")}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </span>
              </button>

              {/* Group Items */}
              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  isExpanded
                    ? "max-h-[2000px] opacity-100"
                    : "max-h-0 opacity-0"
                }`}
              >
                {group.items.map((item) => {
                  const slug = item.categorySlug || item.slug || "";
                  const isActive = selectedCategory === slug;
                  const count = item.productCount || item.count || 0;

                  return (
                    <button
                      key={slug}
                      onClick={() => onSelectCategory(slug)}
                      className={`w-full flex items-center justify-between py-2.5 text-sm transition-all ${
                        isRTL ? "pr-11 pl-4" : "pl-11 pr-4"
                      } ${
                        isActive
                          ? "bg-[#1F4788] text-white font-bold"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-800"
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <CircleDot
                          className={`w-3 h-3 flex-shrink-0 ${isActive ? "text-white" : "text-slate-300"}`}
                        />
                        <span className="truncate">
                          {(() => {
                            const displayName = getProductDisplayName(
                              item,
                              language,
                            );
                            console.log("🔵 Sidebar Item:", {
                              title: item.title,
                              name: item.name,
                              categoryName: item.categoryName,
                              slug: item.slug || item.categorySlug,
                              displayName: displayName,
                            });
                            return displayName;
                          })()}
                        </span>
                      </span>
                      {count > 0 && (
                        <span
                          className={`text-xs px-1.5 py-0.5 rounded-full flex-shrink-0 ${
                            isActive
                              ? "bg-white/20 text-white"
                              : "bg-slate-100 text-slate-400"
                          }`}
                        >
                          {count.toLocaleString("fa-IR")}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   ■  FilterBar Component — فیلتر حرفه‌ای
   ═══════════════════════════════════════════════════════════════════ */
function FilterBar({
  filters,
  setFilters,
  filterOptions,
  language,
  onClearAll,
}) {
  const isRTL = language === "fa" || language === "ar";
  const [isOpen, setIsOpen] = useState(false);

  const activeCount = [
    filters.factory,
    filters.size,
    filters.thickness,
    filters.grade,
    filters.standard,
  ].filter(Boolean).length;

  const selectCls =
    "w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F4788]/30 focus:border-[#1F4788] transition-all appearance-none cursor-pointer";

  const filterFields = [
    {
      key: "factory",
      label: T.factory,
      allLabel: T.allFactories,
      options: filterOptions.factories || [],
      translate: true,
    },
    {
      key: "size",
      label: T.size,
      allLabel: T.allSizes,
      options: filterOptions.sizes || [],
      translate: false,
    },
    {
      key: "thickness",
      label: T.thickness,
      allLabel: T.allThicknesses,
      options: filterOptions.thicknesses || [],
      translate: false,
    },
    {
      key: "grade",
      label: T.grade,
      allLabel: T.allGrades,
      options: filterOptions.grades || [],
      translate: true,
    },
    {
      key: "standard",
      label: T.standard,
      allLabel: T.allStandards,
      options: filterOptions.standards || [],
      translate: true,
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Toggle Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition-all"
      >
        <span className="flex items-center gap-2 text-sm font-bold text-slate-700">
          <SlidersHorizontal className="w-4 h-4 text-[#1F4788]" />
          {txt(T.filters, language)}
          {activeCount > 0 && (
            <span className="bg-[#1F4788] text-white text-xs font-black px-2 py-0.5 rounded-full">
              {activeCount} {txt(T.activeFilters, language)}
            </span>
          )}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {/* Filter Content */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-5 pb-5 pt-1">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {filterFields.map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">
                  {txt(field.label, language)}
                </label>
                <select
                  value={filters[field.key] || ""}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                  className={selectCls}
                >
                  <option value="">{txt(field.allLabel, language)}</option>
                  {field.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {field.translate
                        ? translateFieldValue(opt, language)
                        : opt}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {/* Clear All Filters */}
          {activeCount > 0 && (
            <div className="mt-3 flex justify-end">
              <button
                onClick={onClearAll}
                className="flex items-center gap-1.5 text-xs font-bold text-red-500 hover:text-red-700 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {txt(T.clearAllFilters, language)}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   ■  MiniCart — سبد شناور محصولات انتخاب‌شده
   ═══════════════════════════════════════════════════════════════════ */
function MiniCart({ selectedItems, onRemove, language, onClear }) {
  const isRTL = language === "fa" || language === "ar";
  const [isOpen, setIsOpen] = useState(false);

  if (selectedItems.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
      <div className="relative">
        {/* Floating Badge Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-gradient-to-r from-[#1F4788] to-[#2E5FA0] text-white px-6 py-3.5 rounded-2xl shadow-2xl hover:shadow-3xl transition-all flex items-center gap-3 font-bold"
        >
          <div className="relative">
            <ShoppingCart className="w-5 h-5" />
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-black w-5 h-5 rounded-full flex items-center justify-center">
              {selectedItems.length}
            </span>
          </div>
          <span>
            {selectedItems.length} {txt(T.selectedItemsCount, language)}
          </span>
          <ChevronDown
            className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </button>

        {/* Dropdown List */}
        {isOpen && (
          <div
            className={`absolute bottom-full mb-3 ${isRTL ? "right-0" : "left-0"} w-80 max-h-64 overflow-y-auto bg-white rounded-2xl shadow-2xl border border-slate-200`}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
              <span className="text-sm font-black text-slate-700">
                {txt(T.selectedProducts, language)}
              </span>
              <button
                onClick={onClear}
                className="text-xs text-red-500 hover:text-red-700 font-bold"
              >
                {txt(T.clearSelection, language)}
              </button>
            </div>
            {selectedItems.map((item) => (
              <div
                key={item.product}
                className="flex items-center justify-between px-4 py-2.5 border-b border-slate-50 last:border-b-0 hover:bg-slate-50"
              >
                <span className="text-sm text-slate-700 truncate flex-1">
                  {translateProductName(item.productData?.name || "", language)}
                </span>
                <button
                  onClick={() => onRemove(item.product)}
                  className="text-red-400 hover:text-red-600 flex-shrink-0 ml-2"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   ■  MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════════ */
// ══════════════════════════════════════════════════════════════
// ← این ثابت رو بیرون از کامپوننت بذار (قبل از export default)
// ══════════════════════════════════════════════════════════════
const EXCLUDED_EXTRA_KEYS = new Set([
  "_id",
  "id",
  "price",
  "updatedAt",
  "createdAt",
  "timestamp",
  "__v",
  "url",
  "link",
  "slug",
]);

export default function QuoteRequest() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const isRTL = language === "fa" || language === "ar";

  // ── State ──
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState([]);
  const [categoryGroups, setCategoryGroups] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [totalProductsCount, setTotalProductsCount] = useState(0);

  const [products, setProducts] = useState([]);
  const [productsPage, setProductsPage] = useState(1);
  const [productsPages, setProductsPages] = useState(1);
  const [productsTotal, setProductsTotal] = useState(0);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 450);

  const [filters, setFilters] = useState({
    factory: "",
    size: "",
    thickness: "",
    grade: "",
    standard: "",
  });
  const [filterOptions, setFilterOptions] = useState({
    factories: [],
    sizes: [],
    thicknesses: [],
    grades: [],
    standards: [],
  });
  const [loadingFilters, setLoadingFilters] = useState(false);

  const [selectedItems, setSelectedItems] = useState([]);
  const [buyerInfo, setBuyerInfo] = useState({
    fullName: "",
    phone: "",
    email: "",
    company: "",
    city: "",
  });
  const [generalNote, setGeneralNote] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [quoteNumber, setQuoteNumber] = useState("");
  const [error, setError] = useState("");

  // ── Refs ──
  const productsContainerRef = useRef(null);

  // ═══════════════════════════════════════════════════════════
  // ✅ اضافه شده: ستون‌های داینامیک بر اساس extra_info
  // ═══════════════════════════════════════════════════════════
  const dynamicColumns = useMemo(() => {
    if (!products || !products.length) return [];

    const keyCounts = {};
    products.forEach((p) => {
      if (p.extra_info && typeof p.extra_info === "object") {
        Object.keys(p.extra_info).forEach((k) => {
          if (!EXCLUDED_EXTRA_KEYS.has(k)) {
            keyCounts[k] = (keyCounts[k] || 0) + 1;
          }
        });
      }
    });

    return Object.entries(keyCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([key]) => key);
  }, [products]);

  /* ─── Fetch Categories ─── */
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await client.get("/products/categories");
        const cats = data.categories || data.data || [];
        setCategories(cats);
        setCategoryGroups(groupCategoriesFromAPI(cats));

        const total = cats.reduce(
          (sum, cat) => sum + (cat.productCount || cat.count || 0),
          0,
        );
        setTotalProductsCount(total);
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };
    fetchCategories();
  }, []);

  /* ─── Fetch Filter Options (when category changes) ─── */
  useEffect(() => {
    const fetchFilterOptions = async () => {
      setLoadingFilters(true);
      try {
        const params = {};
        if (selectedCategory) params.categorySlug = selectedCategory;

        const { data } = await client.get("/products/filter-options", {
          params,
        });
        const opts = data.data || data;
        setFilterOptions({
          factories: opts.factories || [],
          sizes: opts.sizes || [],
          thicknesses: opts.thicknesses || [],
          grades: opts.grades || [],
          standards: opts.standards || [],
        });
      } catch (err) {
        console.error("Error fetching filter options:", err);
      } finally {
        setLoadingFilters(false);
      }
    };
    fetchFilterOptions();
  }, [selectedCategory]);

  /* ─── Fetch Products ─── */
  const fetchProducts = useCallback(
    async (page = 1) => {
      setLoadingProducts(true);
      setError("");
      try {
        const params = {
          page,
          limit: 50,
        };

        if (selectedCategory) params.categorySlug = selectedCategory;
        if (debouncedSearch) params.search = debouncedSearch;
        if (filters.factory) params.factory = filters.factory;
        if (filters.size) params.size = filters.size;
        if (filters.thickness) params.thickness = filters.thickness;
        if (filters.grade) params.grade = filters.grade;
        if (filters.standard) params.standard = filters.standard;

        const { data } = await client.get("/products", { params });

        setProducts(data.data || []);
        setProductsPage(data.page || 1);
        setProductsPages(data.pages || 1);
        setProductsTotal(data.total || 0);
      } catch (err) {
        console.error("Error fetching products:", err);
        setProducts([]);
        setProductsTotal(0);
      } finally {
        setLoadingProducts(false);
      }
    },
    [selectedCategory, debouncedSearch, filters],
  );

  useEffect(() => {
    fetchProducts(1);
  }, [fetchProducts]);

  useEffect(() => {
    if (productsContainerRef.current) {
      productsContainerRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [productsPage]);

  /* ─── Category Selection ─── */
  const handleSelectCategory = (slug) => {
    setSelectedCategory(slug);
    setSearchQuery("");
    setFilters({
      factory: "",
      size: "",
      thickness: "",
      grade: "",
      standard: "",
    });
    setProductsPage(1);
  };

  /* ─── Clear Filters ─── */
  const clearAllFilters = () => {
    setFilters({
      factory: "",
      size: "",
      thickness: "",
      grade: "",
      standard: "",
    });
    setSearchQuery("");
  };

  /* ─── Selection Helpers ─── */
  const isProductSelected = (id) =>
    selectedItems.some((item) => item.product === id);

  const addToSelection = (product) => {
    if (isProductSelected(product._id)) return;
    setSelectedItems((prev) => [
      ...prev,
      {
        product: product._id,
        productData: product,
        quantity: 1,
        userNote: "",
      },
    ]);
  };

  const removeFromSelection = (productId) => {
    setSelectedItems((prev) => prev.filter((i) => i.product !== productId));
  };

  const toggleSelection = (product) => {
    if (isProductSelected(product._id)) {
      removeFromSelection(product._id);
    } else {
      addToSelection(product);
    }
  };

  const clearSelection = () => setSelectedItems([]);

  const updateItemQuantity = (productId, value) => {
    const qty = Math.max(1, parseInt(value) || 1);
    setSelectedItems((prev) =>
      prev.map((i) => (i.product === productId ? { ...i, quantity: qty } : i)),
    );
  };

  const updateItemNote = (productId, note) => {
    setSelectedItems((prev) =>
      prev.map((i) => (i.product === productId ? { ...i, userNote: note } : i)),
    );
  };

  /* ─── Submit ─── */
  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError("");
    try {
      const payload = {
        fullName: buyerInfo.fullName,
        phone: buyerInfo.phone,
        email: buyerInfo.email,
        company: buyerInfo.company,
        city: buyerInfo.city,
        generalNote,
        items: selectedItems.map((item) => ({
          product: item.product,
          quantity: item.quantity,
          userNote: item.userNote,
        })),
      };

      const { data } = await client.post("/orders", payload);
      const order = data.data || data;
      setQuoteNumber(order.quoteNumber || "");
      setIsSubmitted(true);
    } catch (err) {
      console.error("Submit error:", err);
      setError(
        err.response?.data?.message || "خطایی رخ داد. لطفاً دوباره تلاش کنید.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ─── Helper: effective price ───
  const getEffectivePrice = (product) => {
    return product?.price || product?.basePrice || 0;
  };

  // ═══════════════════════════════════════════════════════════
  // ادامه: return ( ... JSX ... )
  // ═══════════════════════════════════════════════════════════

  /* ─── CSS Classes ─── */
  const inputCls =
    "w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F4788]/30 focus:border-[#1F4788] transition-all placeholder-slate-400";
  const labelCls = `block text-sm font-black text-slate-600 mb-2 ${isRTL ? "text-right" : "text-left"}`;

  /* ═══════════════════════════════════════════════════════════════════
     ■  RENDER — Success Screen
     ═══════════════════════════════════════════════════════════════════ */
  if (isSubmitted) {
    return (
      <div
        className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex items-center justify-center p-4"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-md w-full text-center border border-slate-100">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <BadgeCheck className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-black text-slate-800 mb-3">
            {txt(T.successTitle, language)}
          </h1>
          <p className="text-slate-500 mb-6">
            {txt(T.successSubtitle, language)}
          </p>

          {quoteNumber && (
            <div className="bg-slate-50 rounded-2xl p-5 mb-8 border border-slate-100">
              <p className="text-sm text-slate-500 mb-1">
                {txt(T.trackNumber, language)}
              </p>
              <p
                className="text-2xl font-black text-[#1F4788] tracking-wider"
                dir="ltr"
              >
                {quoteNumber}
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => navigate("/")}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-3 rounded-xl transition-all"
            >
              {txt(T.backToHome, language)}
            </button>
            <button
              onClick={() => {
                setIsSubmitted(false);
                setStep(1);
                setSelectedItems([]);
                setBuyerInfo({
                  fullName: "",
                  phone: "",
                  email: "",
                  company: "",
                  city: "",
                });
                setGeneralNote("");
                setQuoteNumber("");
              }}
              className="flex-1 bg-[#1F4788] hover:bg-[#2E5FA0] text-white font-bold px-4 py-3 rounded-xl transition-all"
            >
              {txt(T.newRequest, language)}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════════════
     ■  RENDER — Main Form
     ═══════════════════════════════════════════════════════════════════ */
  return (
    <div
      className="min-h-screen bg-gradient-to-b from-slate-50 to-white"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/* ── Hero ── */}
      <div className="bg-gradient-to-r from-[#1F4788] via-[#2E5FA0] to-[#1F4788] text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">
            {txt(T.heroTitle, language)}
          </h1>
          <p className="text-blue-100 text-lg max-w-2xl mx-auto">
            {txt(T.heroSubtitle, language)}
          </p>
        </div>
      </div>

      {/* ── Steps Indicator ── */}
      <div className="max-w-7xl mx-auto px-4 -mt-6">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-4">
          <div className="flex items-center justify-center gap-2 md:gap-4">
            {[
              { num: 1, label: T.step1, icon: Package },
              { num: 2, label: T.step2, icon: User },
              { num: 3, label: T.step3, icon: FileText },
            ].map((s, idx) => {
              const Icon = s.icon;
              const isActive = step === s.num;
              const isDone = step > s.num;
              return (
                <React.Fragment key={s.num}>
                  {idx > 0 && (
                    <div
                      className={`hidden md:block flex-1 h-0.5 max-w-[80px] ${
                        isDone ? "bg-[#1F4788]" : "bg-slate-200"
                      }`}
                    />
                  )}
                  <div
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                      isActive
                        ? "bg-[#1F4788] text-white shadow-lg"
                        : isDone
                          ? "bg-blue-50 text-[#1F4788]"
                          : "text-slate-400"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black ${
                        isActive
                          ? "bg-white/20"
                          : isDone
                            ? "bg-[#1F4788]/10"
                            : "bg-slate-100"
                      }`}
                    >
                      {isDone ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Icon className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <span className="hidden sm:inline">
                      {txt(s.label, language)}
                    </span>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Error Banner ── */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 mt-4">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700 font-medium">{error}</p>
            <button
              onClick={() => setError("")}
              className="mr-auto text-red-400 hover:text-red-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── Main Content ── */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* ═══════ Step 1: Product Selection ═══════ */}
        {step === 1 && (
          <div
            className="flex flex-col lg:flex-row gap-6"
            ref={productsContainerRef}
          >
            {/* Sidebar */}
            <div className="w-full lg:w-72 xl:w-80 flex-shrink-0">
              <div className="lg:sticky lg:top-4">
                <CategorySidebar
                  groups={categoryGroups}
                  selectedCategory={selectedCategory}
                  onSelectCategory={handleSelectCategory}
                  language={language}
                  totalProducts={totalProductsCount}
                />
              </div>
            </div>

            {/* Products Area */}
            <div className="flex-1 min-w-0 space-y-5">
              {/* Search Bar */}
              {/* Search Bar */}
              <div className="relative">
                <Search
                  className={`absolute top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 ${isRTL ? "right-4" : "left-4"}`}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={txt(T.searchPlaceholder, language)}
                  className={`w-full bg-white border border-slate-200 rounded-2xl py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F4788]/30 focus:border-[#1F4788] shadow-sm transition-all placeholder-slate-400 ${
                    isRTL ? "pr-12 pl-10" : "pl-12 pr-10"
                  }`}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className={`absolute top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors ${
                      isRTL ? "left-4" : "right-4"
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Filter Bar */}
              <FilterBar
                filters={filters}
                setFilters={setFilters}
                filterOptions={filterOptions}
                language={language}
                onClearAll={clearAllFilters}
              />

              {/* Results Count */}
              {!loadingProducts && productsTotal > 0 && (
                <div className="flex items-center justify-between px-1">
                  <p className="text-sm text-slate-500">
                    {txt(T.showingResults, language)}{" "}
                    <span className="font-black text-slate-700">
                      {products.length.toLocaleString(
                        isRTL ? "fa-IR" : "en-US",
                      )}
                    </span>{" "}
                    {txt(T.ofTotal, language)}{" "}
                    <span className="font-black text-slate-700">
                      {productsTotal.toLocaleString(isRTL ? "fa-IR" : "en-US")}
                    </span>{" "}
                    {txt(T.results, language)}
                  </p>

                  {/* Sort — optional future feature */}
                  {selectedCategory && (
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      <Tag className="w-3.5 h-3.5" />
                      <span>{selectedCategory}</span>
                    </div>
                  )}
                </div>
              )}

              {/* ── Products Table ── */}
              {loadingProducts ? (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-16 flex flex-col items-center justify-center">
                  <Loader2 className="w-10 h-10 text-[#1F4788] animate-spin mb-4" />
                  <p className="text-sm text-slate-500 font-medium">
                    {txt(T.loadingProducts, language)}
                  </p>
                </div>
              ) : products.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-16 flex flex-col items-center justify-center">
                  <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                    <Package className="w-8 h-8 text-slate-300" />
                  </div>
                  <p className="text-lg font-black text-slate-600 mb-2">
                    {txt(T.noProductFound, language)}
                  </p>
                  <p className="text-sm text-slate-400">
                    {txt(T.noProductHint, language)}
                  </p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                          {/* ردیف */}
                          <th className="px-4 py-3.5 font-black text-slate-600 text-center w-20">
                            ردیف
                          </th>

                          {/* نام محصول */}
                          <th
                            className={`px-4 py-3.5 font-black text-slate-600 ${isRTL ? "text-right" : "text-left"}`}
                          >
                            {txt(T.thProductName, language)}
                          </th>

                          {/* ستون‌های داینامیک از extra_info - بدون ستون ردیف */}
                          {dynamicColumns
                            .filter((col) => col !== "ردیف")
                            .map((colKey) => (
                              <th
                                key={colKey}
                                className="px-4 py-3.5 font-black text-slate-600 text-center whitespace-nowrap"
                              >
                                {translateFieldValue(colKey, language)}
                              </th>
                            ))}

                          {/* قیمت */}
                          <th
                            className={`px-4 py-3.5 font-black text-slate-600 ${isRTL ? "text-left" : "text-right"}`}
                          >
                            {txt(T.thPrice, language)}
                          </th>

                          {/* انتخاب */}
                          <th className="px-4 py-3.5 text-center w-20">
                            {txt(T.thSelect, language)}
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {products.map((product, idx) => {
                          // ═══ DEBUG ═══
                          if (
                            product.name?.includes("2026") ||
                            product.name?.includes("size_")
                          ) {
                            console.log("🔴 آلوده:", {
                              name: product.name,
                              title: product.title,
                              displayName: getProductDisplayName(
                                product,
                                language,
                              ),
                            });
                          }
                          // ═══ END ═══
                          const price = getEffectivePrice(product);
                          const selected = isProductSelected(product._id);

                          return (
                            <tr
                              key={product._id}
                              onClick={() => toggleSelection(product)}
                              className={`border-b border-slate-100 last:border-b-0 cursor-pointer transition-all ${
                                selected
                                  ? "bg-blue-50/70 hover:bg-blue-50"
                                  : "hover:bg-slate-50"
                              }`}
                            >
                              {/* ردیف */}
                              <td className="px-4 py-3.5 text-center text-slate-600 font-medium">
                                {(productsPage - 1) * 50 + idx + 1}
                              </td>
                              {/* نام محصول */}
                              <td
                                className={`px-4 py-3.5 font-bold text-slate-800 ${isRTL ? "text-right" : "text-left"}`}
                              >
                                <span className="leading-relaxed">
                                  {translateProductName(
                                    getProductDisplayName(product, language),
                                    language,
                                  )}
                                </span>
                              </td>

                              {/* ستون‌های داینامیک از extra_info - بدون ستون ردیف */}
                              {dynamicColumns
                                .filter((col) => col !== "ردیف")
                                .map((colKey) => {
                                  const rawVal = product.extra_info?.[colKey];
                                  const displayVal =
                                    rawVal !== null &&
                                    rawVal !== undefined &&
                                    String(rawVal).trim() !== ""
                                      ? String(rawVal)
                                      : "—";

                                  return (
                                    <td
                                      key={colKey}
                                      className="px-4 py-3.5 text-center text-slate-600 whitespace-nowrap"
                                      dir={
                                        /^[\d\s.\/\-×x*]+$/.test(displayVal)
                                          ? "ltr"
                                          : undefined
                                      }
                                    >
                                      {displayVal === "—"
                                        ? "—"
                                        : translateFieldValue(
                                            displayVal,
                                            language,
                                          )}
                                    </td>
                                  );
                                })}

                              {/* قیمت */}
                              <td
                                className={`px-4 py-3.5 font-black whitespace-nowrap ${
                                  price > 0
                                    ? "text-emerald-600"
                                    : "text-amber-600"
                                } ${isRTL ? "text-left" : "text-right"}`}
                              >
                                {price > 0
                                  ? Number(price).toLocaleString(
                                      isRTL ? "fa-IR" : "en-US",
                                    ) + (isRTL ? " تومان" : " T")
                                  : txt(T.contactForPrice, language)}
                              </td>

                              {/* انتخاب */}
                              <td className="px-4 py-3.5 text-center">
                                <div
                                  className={`w-6 h-6 rounded-lg border-2 mx-auto flex items-center justify-center transition-all ${
                                    selected
                                      ? "bg-[#1F4788] border-[#1F4788] text-white shadow-md"
                                      : "border-slate-300 hover:border-[#1F4788] bg-white"
                                  }`}
                                >
                                  {selected && (
                                    <Check className="w-3.5 h-3.5" />
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* ── Pagination ── */}
                  {productsPages > 1 && (
                    <div className="flex items-center justify-center gap-2 px-6 py-4 border-t border-slate-100 bg-slate-50/50">
                      <button
                        onClick={() => {
                          const prev = Math.max(1, productsPage - 1);
                          setProductsPage(prev);
                          fetchProducts(prev);
                        }}
                        disabled={productsPage <= 1}
                        className="flex items-center gap-1 px-3 py-2 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                      >
                        {isRTL ? (
                          <ChevronRight className="w-4 h-4" />
                        ) : (
                          <ChevronLeft className="w-4 h-4" />
                        )}
                        {txt(T.prevPage, language)}
                      </button>

                      <div className="flex items-center gap-1">
                        {/* Page Numbers */}
                        {(() => {
                          const pages = [];
                          const total = productsPages;
                          const current = productsPage;
                          let start = Math.max(1, current - 2);
                          let end = Math.min(total, current + 2);

                          if (start > 1) {
                            pages.push(
                              <button
                                key={1}
                                onClick={() => {
                                  setProductsPage(1);
                                  fetchProducts(1);
                                }}
                                className="w-9 h-9 text-sm font-bold rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-all"
                              >
                                {(1).toLocaleString(isRTL ? "fa-IR" : "en-US")}
                              </button>,
                            );
                            if (start > 2) {
                              pages.push(
                                <span
                                  key="dots-start"
                                  className="px-1 text-slate-400"
                                >
                                  ...
                                </span>,
                              );
                            }
                          }

                          for (let i = start; i <= end; i++) {
                            pages.push(
                              <button
                                key={i}
                                onClick={() => {
                                  setProductsPage(i);
                                  fetchProducts(i);
                                }}
                                className={`w-9 h-9 text-sm font-black rounded-xl transition-all ${
                                  i === current
                                    ? "bg-[#1F4788] text-white shadow-lg"
                                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                }`}
                              >
                                {i.toLocaleString(isRTL ? "fa-IR" : "en-US")}
                              </button>,
                            );
                          }

                          if (end < total) {
                            if (end < total - 1) {
                              pages.push(
                                <span
                                  key="dots-end"
                                  className="px-1 text-slate-400"
                                >
                                  ...
                                </span>,
                              );
                            }
                            pages.push(
                              <button
                                key={total}
                                onClick={() => {
                                  setProductsPage(total);
                                  fetchProducts(total);
                                }}
                                className="w-9 h-9 text-sm font-bold rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-all"
                              >
                                {total.toLocaleString(
                                  isRTL ? "fa-IR" : "en-US",
                                )}
                              </button>,
                            );
                          }

                          return pages;
                        })()}
                      </div>

                      <button
                        onClick={() => {
                          const next = Math.min(
                            productsPages,
                            productsPage + 1,
                          );
                          setProductsPage(next);
                          fetchProducts(next);
                        }}
                        disabled={productsPage >= productsPages}
                        className="flex items-center gap-1 px-3 py-2 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                      >
                        {txt(T.nextPage, language)}
                        {isRTL ? (
                          <ChevronLeft className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ── Selected Products Summary (below table) ── */}
              {selectedItems.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  {/* Header */}
                  <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-blue-50 to-white">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-[#1F4788] rounded-xl flex items-center justify-center">
                        <ShoppingCart className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h3 className="font-black text-slate-800 text-sm">
                          {txt(T.selectedProducts, language)}
                        </h3>
                        <p className="text-xs text-slate-400">
                          {selectedItems.length}{" "}
                          {txt(T.selectedItemsCount, language)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={clearSelection}
                      className="flex items-center gap-1.5 text-xs font-bold text-red-500 hover:text-red-700 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {txt(T.clearSelection, language)}
                    </button>
                  </div>

                  {/* Items List */}
                  <div className="divide-y divide-slate-100">
                    {selectedItems.map((item, idx) => {
                      const pd = item.productData;
                      const price = pd ? getEffectivePrice(pd) : 0;

                      return (
                        <div
                          key={item.product}
                          className="px-5 py-4 hover:bg-slate-50/50 transition-all"
                        >
                          <div className="flex items-start gap-4">
                            {/* Index Badge */}
                            <div className="w-8 h-8 bg-[#1F4788]/10 text-[#1F4788] rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0">
                              {(idx + 1).toLocaleString(
                                isRTL ? "fa-IR" : "en-US",
                              )}
                            </div>

                            {/* Product Info */}
                            <div className="flex-1 min-w-0">
                              {/* ──── نام محصول: از getProductDisplayName ──── */}
                              <h4 className="font-bold text-slate-800 text-sm truncate">
                                {translateProductName(
                                  getProductDisplayName(pd, language),
                                  language,
                                )}
                              </h4>

                              {/* ──── بَج‌های داینامیک از extra_info ──── */}
                              <div className="flex flex-wrap gap-2 text-xs text-slate-400 mb-3">
                                {pd?.extra_info &&
                                  typeof pd.extra_info === "object" &&
                                  Object.entries(pd.extra_info)
                                    .filter(
                                      ([k, v]) =>
                                        !EXCLUDED_EXTRA_KEYS.has(k) &&
                                        v !== null &&
                                        v !== undefined &&
                                        String(v).trim() !== "",
                                    )
                                    .slice(0, 6)
                                    .map(([key, val]) => (
                                      <span
                                        key={key}
                                        className="bg-slate-100 px-2 py-0.5 rounded-md"
                                        dir={
                                          /^[\d\s.\/\-×x*]+$/.test(String(val))
                                            ? "ltr"
                                            : undefined
                                        }
                                        title={translateFieldValue(
                                          key,
                                          language,
                                        )}
                                      >
                                        {translateFieldValue(
                                          String(val),
                                          language,
                                        )}
                                      </span>
                                    ))}

                                {/* قیمت badge */}
                                {price > 0 && (
                                  <span className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-md font-bold">
                                    {Number(price).toLocaleString(
                                      isRTL ? "fa-IR" : "en-US",
                                    )}{" "}
                                    {isRTL ? "تومان" : "T"}
                                  </span>
                                )}
                              </div>

                              {/* Quantity & Note */}
                              <div className="flex flex-wrap items-center gap-3">
                                {/* Quantity */}
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() =>
                                      updateItemQuantity(
                                        item.product,
                                        item.quantity - 1,
                                      )
                                    }
                                    disabled={item.quantity <= 1}
                                    className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center disabled:opacity-40 transition-all"
                                  >
                                    <Minus className="w-3.5 h-3.5 text-slate-600" />
                                  </button>
                                  <input
                                    type="number"
                                    min={1}
                                    value={item.quantity}
                                    onChange={(e) =>
                                      updateItemQuantity(
                                        item.product,
                                        e.target.value,
                                      )
                                    }
                                    className="w-16 h-8 text-center text-sm font-black bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F4788]/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                  />
                                  <button
                                    onClick={() =>
                                      updateItemQuantity(
                                        item.product,
                                        item.quantity + 1,
                                      )
                                    }
                                    className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-all"
                                  >
                                    <Plus className="w-3.5 h-3.5 text-slate-600" />
                                  </button>
                                  <span className="text-xs text-slate-400 mr-1">
                                    {translateFieldValue(
                                      pd?.unit || "کیلوگرم",
                                      language,
                                    )}
                                  </span>
                                </div>

                                {/* Note */}
                                <input
                                  type="text"
                                  value={item.userNote}
                                  onChange={(e) =>
                                    updateItemNote(item.product, e.target.value)
                                  }
                                  placeholder={txt(
                                    T.itemNotePlaceholder,
                                    language,
                                  )}
                                  className="flex-1 min-w-[200px] h-8 text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 focus:outline-none focus:ring-2 focus:ring-[#1F4788]/20 placeholder-slate-300 transition-all"
                                />
                              </div>
                            </div>

                            {/* Remove Button */}
                            <button
                              onClick={() => removeFromSelection(item.product)}
                              className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 flex items-center justify-center text-red-400 hover:text-red-600 transition-all flex-shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Continue Button */}
                  <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/50">
                    <button
                      onClick={() => setStep(2)}
                      className="w-full bg-gradient-to-r from-[#1F4788] to-[#2E5FA0] text-white font-black py-3.5 rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all flex items-center justify-center gap-2"
                    >
                      {txt(T.continueBuyer, language)}
                      {isRTL ? (
                        <ChevronLeft className="w-5 h-5" />
                      ) : (
                        <ChevronRight className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ═══════ Step 2: Buyer Info ═══════ */}
        {step === 2 && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              {/* Header */}
              <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-blue-50 to-white">
                <h2 className="text-xl font-black text-slate-800 flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#1F4788] rounded-xl flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  {txt(T.yourInfo, language)}
                </h2>
              </div>

              {/* Form Fields */}
              <div className="p-6 space-y-5">
                {/* Full Name */}
                <div>
                  <label className={labelCls}>
                    <span className="flex items-center gap-1.5">
                      <User className="w-4 h-4 text-slate-400" />
                      {txt(T.fullName, language)}{" "}
                      <span className="text-red-400">*</span>
                    </span>
                  </label>
                  <input
                    type="text"
                    value={buyerInfo.fullName}
                    onChange={(e) =>
                      setBuyerInfo((p) => ({ ...p, fullName: e.target.value }))
                    }
                    placeholder={txt(T.fullNamePlaceholder, language)}
                    className={inputCls}
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className={labelCls}>
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-slate-400" />
                      {txt(T.phoneNumber, language)}{" "}
                      <span className="text-red-400">*</span>
                    </span>
                  </label>
                  <input
                    type="tel"
                    value={buyerInfo.phone}
                    onChange={(e) =>
                      setBuyerInfo((p) => ({ ...p, phone: e.target.value }))
                    }
                    placeholder="09xxxxxxxxx"
                    dir="ltr"
                    className={`${inputCls} text-left`}
                  />
                </div>

                {/* Email */}
                <div>
                  <label className={labelCls}>
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-slate-400" />
                      {txt(T.emailOptional, language)}
                    </span>
                  </label>
                  <input
                    type="email"
                    value={buyerInfo.email}
                    onChange={(e) =>
                      setBuyerInfo((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="email@example.com"
                    dir="ltr"
                    className={`${inputCls} text-left`}
                  />
                </div>

                {/* Company & City — Side by Side */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>
                      <span className="flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-slate-400" />
                        {txt(T.companyOptional, language)}
                      </span>
                    </label>
                    <input
                      type="text"
                      value={buyerInfo.company}
                      onChange={(e) =>
                        setBuyerInfo((p) => ({ ...p, company: e.target.value }))
                      }
                      placeholder={txt(T.companyPlaceholder, language)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        {txt(T.cityOptional, language)}
                      </span>
                    </label>
                    <input
                      type="text"
                      value={buyerInfo.city}
                      onChange={(e) =>
                        setBuyerInfo((p) => ({ ...p, city: e.target.value }))
                      }
                      placeholder={txt(T.cityPlaceholder, language)}
                      className={inputCls}
                    />
                  </div>
                </div>

                {/* General Note */}
                <div>
                  <label className={labelCls}>
                    <span className="flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-slate-400" />
                      {txt(T.noteLabel, language)}
                    </span>
                  </label>
                  <textarea
                    value={generalNote}
                    onChange={(e) => setGeneralNote(e.target.value)}
                    rows={4}
                    placeholder={txt(T.notePlaceholder, language)}
                    className={`${inputCls} resize-none`}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex items-center gap-2 px-5 py-3 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
                >
                  {isRTL ? (
                    <ChevronRight className="w-4 h-4" />
                  ) : (
                    <ChevronLeft className="w-4 h-4" />
                  )}
                  {txt(T.back, language)}
                </button>
                <button
                  onClick={() => {
                    // Validate
                    if (!buyerInfo.fullName.trim()) {
                      setError(txt(T.nameRequired, language));
                      return;
                    }
                    if (!buyerInfo.phone.trim()) {
                      setError(txt(T.phoneRequired, language));
                      return;
                    }
                    setError("");
                    setStep(3);
                  }}
                  className="flex items-center gap-2 px-6 py-3 text-sm font-black text-white bg-gradient-to-r from-[#1F4788] to-[#2E5FA0] rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all"
                >
                  {txt(T.finalReview, language)}
                  {isRTL ? (
                    <ChevronLeft className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ═══════ Step 3: Review & Submit ═══════ */}
        {step === 3 && (
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Buyer Info Summary */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-blue-50 to-white">
                <h3 className="font-black text-slate-800 flex items-center gap-2">
                  <User className="w-4 h-4 text-[#1F4788]" />
                  {txt(T.yourInfo, language)}
                </h3>
                <button
                  onClick={() => setStep(2)}
                  className="text-xs font-bold text-[#1F4788] hover:underline"
                >
                  {txt(T.edit, language)}
                </button>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  {[
                    { label: T.name, value: buyerInfo.fullName, icon: User },
                    { label: T.phone, value: buyerInfo.phone, icon: Phone },
                    { label: T.email, value: buyerInfo.email, icon: Mail },
                    {
                      label: T.company,
                      value: buyerInfo.company,
                      icon: Building2,
                    },
                    { label: T.city, value: buyerInfo.city, icon: MapPin },
                    { label: T.note, value: generalNote, icon: MessageSquare },
                  ]
                    .filter((f) => f.value)
                    .map((field) => {
                      const Icon = field.icon;
                      return (
                        <div
                          key={txt(field.label, "en")}
                          className="flex items-start gap-3"
                        >
                          <Icon className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-xs text-slate-400 font-bold mb-0.5">
                              {txt(field.label, language)}
                            </p>
                            <p
                              className="text-slate-700 font-medium"
                              dir={
                                field.label === T.phone ||
                                field.label === T.email
                                  ? "ltr"
                                  : undefined
                              }
                            >
                              {field.value}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* Selected Products Summary */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-blue-50 to-white">
                <h3 className="font-black text-slate-800 flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#1F4788]" />
                  {txt(T.selectedProducts, language)} ({selectedItems.length})
                </h3>
                <button
                  onClick={() => setStep(1)}
                  className="text-xs font-bold text-[#1F4788] hover:underline"
                >
                  {txt(T.edit, language)}
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {selectedItems.map((item, idx) => {
                  const pd = item.productData;
                  const price = pd ? getEffectivePrice(pd) : 0;

                  return (
                    <div
                      key={item.product}
                      className="px-6 py-4 flex items-center gap-4"
                    >
                      <div className="w-8 h-8 bg-[#1F4788]/10 text-[#1F4788] rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0">
                        {(idx + 1).toLocaleString(isRTL ? "fa-IR" : "en-US")}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-slate-800 text-sm truncate">
                          {translateProductName(
                            getProductDisplayName(pd, language),
                            language,
                          )}
                        </h4>

                        <div className="flex flex-wrap gap-2 text-xs text-slate-400 mt-1">
                          {pd?.factory && (
                            <span>
                              {translateFieldValue(pd.factory, language)}
                            </span>
                          )}
                          {pd?.size && <span dir="ltr">{pd.size}</span>}
                          {item.userNote && (
                            <span className="text-amber-500">
                              📝 {item.userNote}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-black text-slate-700">
                          {item.quantity.toLocaleString(
                            isRTL ? "fa-IR" : "en-US",
                          )}{" "}
                          <span className="text-xs text-slate-400 font-medium">
                            {translateFieldValue(
                              pd?.unit || "کیلوگرم",
                              language,
                            )}
                          </span>
                        </p>
                        {price > 0 && (
                          <p className="text-xs text-emerald-600 font-bold mt-0.5">
                            {Number(price).toLocaleString(
                              isRTL ? "fa-IR" : "en-US",
                            )}{" "}
                            {isRTL ? "تومان" : "Toman"}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Price Notice */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <span className="font-black text-amber-700">
                  {txt(T.notice, language)}
                </span>{" "}
                <span className="text-amber-600">
                  {txt(T.priceNotice, language)}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between gap-3">
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-2 px-5 py-3 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
              >
                {isRTL ? (
                  <ChevronRight className="w-4 h-4" />
                ) : (
                  <ChevronLeft className="w-4 h-4" />
                )}
                {txt(T.back, language)}
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex items-center gap-2 px-8 py-3.5 text-sm font-black text-white bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl hover:shadow-lg hover:shadow-green-500/25 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {txt(T.submitting, language)}
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    {txt(T.submitQuote, language)}
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── MiniCart (Floating) — Only in Step 1 ── */}
      {step === 1 && (
        <MiniCart
          selectedItems={selectedItems}
          onRemove={removeFromSelection}
          language={language}
          onClear={clearSelection}
        />
      )}
    </div>
  );
}
