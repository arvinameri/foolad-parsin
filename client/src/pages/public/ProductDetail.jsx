// client/src/pages/public/ProductDetail.jsx
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  FiRefreshCw,
  FiArrowRight,
  FiArrowLeft,
  FiTrendingUp,
  FiTrendingDown,
  FiMinus,
  FiPhone,
  FiClock,
  FiFilter,
  FiChevronDown,
  FiChevronUp,
  FiSearch,
  FiX,
} from "react-icons/fi";
import { useLanguage } from "../../context/LanguageContext";

/* ─────────────────────────────────────────────
   ثابت‌ها
───────────────────────────────────────────── */
const API_BASE = import.meta.env.VITE_API_URL || "";
const REFRESH_INTERVAL = 5 * 60 * 1000; // 5 دقیقه
const VAT_RATE = 0.09;

/* ─────────────────────────────────────────────
   ستون‌های پایه فارسی - اینها کلید هستند
   ترجمه‌شان از API ترجمه می‌آید
───────────────────────────────────────────── */
const BASE_COLUMNS_KEYS = [
  "محصول",
  "کارخانه",
  "سایز",
  "ضخامت",
  "حالت",
  "استاندارد",
  "وزن",
  "طول",
  "عرض",
  "واحد",
  "محل بارگیری",
  "قیمت (تومان)",
  "تغییر",
];

/* ─────────────────────────────────────────────
   کامپوننت اصلی
───────────────────────────────────────────── */
const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { language, isRTL, t } = useLanguage();

  // ─── State ───
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [showVAT, setShowVAT] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [expandedFactories, setExpandedFactories] = useState({});

  // ─── ترجمه‌های سرور ───
  const [serverTranslations, setServerTranslations] = useState({
    slugs: {},
    columns: {},
    categories: {},
  });

  /* ─────────────────────────────────────────────
     بارگذاری ترجمه‌ها از سرور
  ───────────────────────────────────────────── */
  useEffect(() => {
    const fetchTranslations = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/api/translations?lang=${language}`,
        );
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            setServerTranslations({
              slugs: data.slugs || {},
              columns: data.columns || {},
              categories: data.categories || {},
            });
          }
        }
      } catch (err) {
        console.warn("Could not load translations:", err.message);
      }
    };
    fetchTranslations();
  }, [language]);

  /* ─────────────────────────────────────────────
     تابع ترجمه ستون - اول از API سرور، بعد از فرانت
  ───────────────────────────────────────────── */
  const translateColumn = useCallback(
    (faColumnName) => {
      // اول از ترجمه‌های سرور
      if (serverTranslations.columns[faColumnName]) {
        return serverTranslations.columns[faColumnName];
      }
      // بعد از ترجمه‌های فرانت‌اند
      const frontKey = `col_${faColumnName}`;
      const frontTranslation = t(frontKey);
      if (frontTranslation !== frontKey) {
        return frontTranslation;
      }
      // fallback
      return faColumnName;
    },
    [serverTranslations.columns, t],
  );

  /* ─────────────────────────────────────────────
     تابع ترجمه عنوان صفحه (slug)
  ───────────────────────────────────────────── */
  const translatedPageTitle = useMemo(() => {
    if (serverTranslations.slugs[slug]) {
      return serverTranslations.slugs[slug];
    }
    const frontTranslation = t(slug);
    if (frontTranslation !== slug) {
      return frontTranslation;
    }
    return slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }, [slug, serverTranslations.slugs, t]);

  /* ─────────────────────────────────────────────
     بارگذاری محصولات از API
  ───────────────────────────────────────────── */
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(
        `${API_BASE}/api/products?categorySlug=${slug}&limit=2000`,
      );

      if (!res.ok) {
        throw new Error(
          language === "fa"
            ? "خطا در دریافت اطلاعات"
            : language === "ar"
              ? "خطأ في جلب البيانات"
              : "Error fetching data",
        );
      }

      const data = await res.json();
      const productList = data.products || data.data || data || [];
      setProducts(Array.isArray(productList) ? productList : []);
      setLastUpdated(new Date());

      // باز کردن همه کارخانه‌ها به صورت پیش‌فرض
      const factories = {};
      productList.forEach((p) => {
        const factory = p.factory || p.کارخانه || "سایر";
        factories[factory] = true;
      });
      setExpandedFactories(factories);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [slug, language]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  /* ─────────────────────────────────────────────
     Auto-Refresh
  ───────────────────────────────────────────── */
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(fetchProducts, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [autoRefresh, fetchProducts]);

  /* ─────────────────────────────────────────────
     تشخیص ستون‌های پر (حذف ستون‌های خالی)
  ───────────────────────────────────────────── */
  const activeColumns = useMemo(() => {
    if (!products.length) return [];

    const columnsWithData = new Set();

    products.forEach((product) => {
      // بررسی فیلدهای اصلی
      if (product.name || product.محصول) columnsWithData.add("محصول");
      if (product.factory || product.کارخانه) columnsWithData.add("کارخانه");
      if (product.unit || product.واحد) columnsWithData.add("واحد");
      if (
        product.price !== undefined &&
        product.price !== null &&
        product.price !== 0
      )
        columnsWithData.add("قیمت (تومان)");
      if (product.is_contact_price) columnsWithData.add("قیمت (تومان)");
      if (product.trend || product.change || product.تغییر)
        columnsWithData.add("تغییر");

      // بررسی extraColumns
      if (product.extraColumns && typeof product.extraColumns === "object") {
        Object.keys(product.extraColumns).forEach((key) => {
          const val = product.extraColumns[key];
          if (
            val !== undefined &&
            val !== null &&
            val !== "" &&
            val !== "-" &&
            val !== "0"
          ) {
            columnsWithData.add(key);
          }
        });
      }
    });

    // فیلتر ستون‌هایی که دیتا دارند و ستون نمودار رو حذف کن
    return BASE_COLUMNS_KEYS.filter((col) => {
      if (col === "نمودار" || col === "chart") return false;
      return columnsWithData.has(col);
    });
  }, [products]);

  /* ─────────────────────────────────────────────
     گروه‌بندی بر اساس کارخانه
  ───────────────────────────────────────────── */
  const groupedByFactory = useMemo(() => {
    let filtered = [...products];

    // جستجو
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase();
      filtered = filtered.filter((p) => {
        const name = (p.name || p.محصول || "").toLowerCase();
        const factory = (p.factory || p.کارخانه || "").toLowerCase();
        const size = (p.extraColumns?.["سایز"] || "").toLowerCase();
        return (
          name.includes(term) || factory.includes(term) || size.includes(term)
        );
      });
    }

    // گروه‌بندی
    const groups = {};
    filtered.forEach((p) => {
      const factory = p.factory || p.کارخانه || "سایر";
      if (!groups[factory]) groups[factory] = [];
      groups[factory].push(p);
    });

    // مرتب‌سازی درون هر گروه
    if (sortConfig.key) {
      Object.keys(groups).forEach((factory) => {
        groups[factory].sort((a, b) => {
          let valA = getCellValue(a, sortConfig.key);
          let valB = getCellValue(b, sortConfig.key);

          // مقایسه عددی اگه عدد بود
          const numA = parseFloat(String(valA).replace(/,/g, ""));
          const numB = parseFloat(String(valB).replace(/,/g, ""));
          if (!isNaN(numA) && !isNaN(numB)) {
            return sortConfig.direction === "asc" ? numA - numB : numB - numA;
          }

          // مقایسه متنی
          valA = String(valA || "");
          valB = String(valB || "");
          if (sortConfig.direction === "asc") {
            return valA.localeCompare(valB, "fa");
          }
          return valB.localeCompare(valA, "fa");
        });
      });
    }

    return groups;
  }, [products, searchTerm, sortConfig]);

  /* ─────────────────────────────────────────────
     استخراج مقدار سلول
  ───────────────────────────────────────────── */
  function getCellValue(product, columnKey) {
    switch (columnKey) {
      case "محصول":
        return product.name || product.محصول || "-";
      case "کارخانه":
        return product.factory || product.کارخانه || "-";
      case "واحد":
        return product.unit || product.واحد || "-";
      case "قیمت (تومان)":
        return product.price || 0;
      case "تغییر":
        return product.trend || product.change || product.تغییر || "-";
      default:
        return product.extraColumns?.[columnKey] || "-";
    }
  }

  /* ─────────────────────────────────────────────
     مرتب‌سازی
  ───────────────────────────────────────────── */
  const handleSort = (columnKey) => {
    setSortConfig((prev) => {
      if (prev.key === columnKey) {
        return {
          key: columnKey,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key: columnKey, direction: "asc" };
    });
  };

  /* ─────────────────────────────────────────────
     باز/بسته کردن کارخانه
  ───────────────────────────────────────────── */
  const toggleFactory = (factory) => {
    setExpandedFactories((prev) => ({
      ...prev,
      [factory]: !prev[factory],
    }));
  };

  /* ─────────────────────────────────────────────
     متن‌های ثابت ترجمه‌شده
  ───────────────────────────────────────────── */
  const texts = useMemo(
    () => ({
      backToHome:
        language === "fa"
          ? "بازگشت به خانه"
          : language === "ar"
            ? "العودة للرئيسية"
            : "Back to Home",
      livePrice:
        language === "fa"
          ? "قیمت لحظه‌ای"
          : language === "ar"
            ? "السعر اللحظي"
            : "Live Price",
      autoRefresh:
        language === "fa"
          ? "بروزرسانی خودکار"
          : language === "ar"
            ? "تحديث تلقائي"
            : "Auto Refresh",
      refresh:
        language === "fa"
          ? "بروزرسانی"
          : language === "ar"
            ? "تحديث"
            : "Refresh",
      addVat:
        language === "fa"
          ? "+ ۹٪ مالیات"
          : language === "ar"
            ? "+ ٩٪ ضريبة"
            : "+ 9% VAT",
      searchPlaceholder:
        language === "fa"
          ? "جستجو در محصولات..."
          : language === "ar"
            ? "البحث في المنتجات..."
            : "Search products...",
      noResults:
        language === "fa"
          ? "محصولی یافت نشد"
          : language === "ar"
            ? "لم يتم العثور على منتج"
            : "No products found",
      contactPrice:
        language === "fa"
          ? "تماس بگیرید"
          : language === "ar"
            ? "اتصل بنا"
            : "Contact Us",
      toman:
        language === "fa" ? "تومان" : language === "ar" ? "تومان" : "Toman",
      lastUpdate:
        language === "fa"
          ? "آخرین بروزرسانی"
          : language === "ar"
            ? "آخر تحديث"
            : "Last Update",
      row: language === "fa" ? "ردیف" : language === "ar" ? "صف" : "Row",
      retry:
        language === "fa"
          ? "تلاش مجدد"
          : language === "ar"
            ? "إعادة المحاولة"
            : "Retry",
      errorLoading:
        language === "fa"
          ? "خطا در بارگذاری اطلاعات"
          : language === "ar"
            ? "خطأ في تحميل البيانات"
            : "Error loading data",
      products:
        language === "fa" ? "محصول" : language === "ar" ? "منتج" : "product",
      everyFiveMin:
        language === "fa"
          ? "هر ۵ دقیقه"
          : language === "ar"
            ? "كل ٥ دقائق"
            : "Every 5 min",
    }),
    [language],
  );

  /* ─────────────────────────────────────────────
     فرمت تاریخ بر اساس زبان
  ───────────────────────────────────────────── */
  const formatDate = useCallback(
    (dateStr) => {
      if (!dateStr) return "-";
      try {
        const date = new Date(dateStr);
        if (language === "fa") {
          return date.toLocaleDateString("fa-IR", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
          });
        }
        if (language === "ar") {
          return date.toLocaleDateString("ar-SA", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
          });
        }
        return date.toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
      } catch {
        return dateStr;
      }
    },
    [language],
  );

  /* ─────────────────────────────────────────────
     فرمت قیمت
  ───────────────────────────────────────────── */
  const formatPrice = useCallback(
    (price, isContact) => {
      if (isContact || !price || price === 0) {
        return {
          text: texts.contactPrice,
          isContact: true,
        };
      }
      const finalPrice = showVAT ? Math.round(price * (1 + VAT_RATE)) : price;
      return {
        text: finalPrice.toLocaleString(
          language === "fa" ? "fa-IR" : language === "ar" ? "ar-SA" : "en-US",
        ),
        isContact: false,
      };
    },
    [showVAT, language, texts.contactPrice],
  );

  /* ─────────────────────────────────────────────
     رندر نشانگر روند (Trend)
  ───────────────────────────────────────────── */
  const renderTrend = (product) => {
    const trend = product.trend || product.change || product.تغییر;
    if (!trend || trend === "-" || trend === "stable" || trend === "ثابت") {
      return (
        <span className="inline-flex items-center gap-1 text-gray-400">
          <FiMinus size={16} />
        </span>
      );
    }
    if (
      trend === "up" ||
      trend === "افزایش" ||
      (typeof trend === "string" && trend.includes("+"))
    ) {
      return (
        <span className="inline-flex items-center gap-1 text-green-600 font-medium">
          <FiTrendingUp size={16} />
          {typeof trend === "string" && trend.includes("+") ? trend : ""}
        </span>
      );
    }
    if (
      trend === "down" ||
      trend === "کاهش" ||
      (typeof trend === "string" && trend.includes("-"))
    ) {
      return (
        <span className="inline-flex items-center gap-1 text-red-600 font-medium">
          <FiTrendingDown size={16} />
          {typeof trend === "string" && trend.includes("-") ? trend : ""}
        </span>
      );
    }
    return <span className="text-gray-500 text-sm">{trend}</span>;
  };

  /* ─────────────────────────────────────────────
     آیکون مرتب‌سازی
  ───────────────────────────────────────────── */
  const renderSortIcon = (columnKey) => {
    if (sortConfig.key !== columnKey) {
      return <FiFilter size={12} className="opacity-30" />;
    }
    return sortConfig.direction === "asc" ? (
      <FiChevronUp size={14} className="text-blue-600" />
    ) : (
      <FiChevronDown size={14} className="text-blue-600" />
    );
  };

  /* ─────────────────────────────────────────────
     صفحه لودینگ
  ───────────────────────────────────────────── */
  if (loading && !products.length) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-gray-200"></div>
            <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"></div>
          </div>
          <h2 className="text-xl font-bold text-gray-700 mb-2">
            {translatedPageTitle}
          </h2>
          <p className="text-gray-500">{t("loading") || "..."}</p>
        </div>
      </div>
    );
  }

  /* ─────────────────────────────────────────────
     صفحه خطا
  ───────────────────────────────────────────── */
  if (error && !products.length) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-2xl shadow-lg max-w-md mx-4">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <FiX size={32} className="text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            {texts.errorLoading}
          </h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <button
            onClick={fetchProducts}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium"
          >
            {texts.retry}
          </button>
        </div>
      </div>
    );
  }

  /* ─────────────────────────────────────────────
     تعداد کل محصولات
  ───────────────────────────────────────────── */
  const totalFilteredProducts = Object.values(groupedByFactory).reduce(
    (sum, arr) => sum + arr.length,
    0,
  );

  /* ─────────────────────────────────────────────
     رندر اصلی
  ───────────────────────────────────────────── */
  return (
    <div
      className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/* ── هدر بالای صفحه ── */}
      <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
        <div className="container mx-auto px-4 py-4">
          {/* سطر اول: ناوبری و عنوان */}
          <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(-1)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title={texts.backToHome}
              >
                {isRTL ? <FiArrowRight size={20} /> : <FiArrowLeft size={20} />}
              </button>

              <div>
                <h1 className="text-xl md:text-2xl font-extrabold text-gray-800">
                  {translatedPageTitle}
                </h1>
                <div className="flex items-center gap-2 mt-1">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                  </span>
                  <span className="text-xs text-gray-500">
                    {texts.livePrice}
                  </span>
                  {lastUpdated && (
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <FiClock size={10} />
                      {formatDate(lastUpdated)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* دکمه‌ها */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* بروزرسانی */}
              <button
                onClick={fetchProducts}
                disabled={loading}
                className={`flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border transition-all ${
                  loading
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white border-gray-200 hover:bg-blue-50 hover:border-blue-300 text-gray-700"
                }`}
              >
                <FiRefreshCw
                  size={14}
                  className={loading ? "animate-spin" : ""}
                />
                {texts.refresh}
              </button>

              {/* بروزرسانی خودکار */}
              <label className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white hover:bg-gray-50 cursor-pointer transition-all">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span>{texts.autoRefresh}</span>
                {autoRefresh && (
                  <span className="text-[10px] text-green-600">
                    ({texts.everyFiveMin})
                  </span>
                )}
              </label>

              {/* VAT */}
              <label className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white hover:bg-gray-50 cursor-pointer transition-all">
                <input
                  type="checkbox"
                  checked={showVAT}
                  onChange={(e) => setShowVAT(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span>{texts.addVat}</span>
              </label>
            </div>
          </div>

          {/* سطر دوم: جستجو و آمار */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <FiSearch
                className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${
                  isRTL ? "right-3" : "left-3"
                }`}
                size={16}
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={texts.searchPlaceholder}
                className={`w-full py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  isRTL ? "pr-10 pl-3" : "pl-10 pr-3"
                }`}
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className={`absolute top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 ${
                    isRTL ? "left-3" : "right-3"
                  }`}
                >
                  <FiX size={14} />
                </button>
              )}
            </div>

            <span className="text-sm text-gray-500">
              {totalFilteredProducts.toLocaleString(
                language === "fa" ? "fa-IR" : "en-US",
              )}{" "}
              {texts.products}
            </span>
          </div>
        </div>
      </div>

      {/* ── محتوای اصلی ── */}
      <div className="container mx-auto px-4 py-6">
        {Object.keys(groupedByFactory).length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <FiSearch size={48} className="mx-auto mb-4 text-gray-300" />
            <p className="text-lg text-gray-500">{texts.noResults}</p>
          </div>
        ) : (
          Object.entries(groupedByFactory).map(
            ([factoryName, factoryProducts]) => (
              <div
                key={factoryName}
                className="mb-6 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
              >
                {/* هدر کارخانه */}
                <button
                  onClick={() => toggleFactory(factoryName)}
                  className="w-full px-5 py-4 flex items-center justify-between bg-gradient-to-r from-blue-50 via-white to-white hover:from-blue-100 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center font-bold text-sm shadow-sm">
                      {factoryName.charAt(0)}
                    </div>
                    <div className={`text-${isRTL ? "right" : "left"}`}>
                      <h2 className="text-base md:text-lg font-bold text-gray-800">
                        {factoryName}
                      </h2>
                      <span className="text-xs text-gray-500">
                        {factoryProducts.length.toLocaleString(
                          language === "fa" ? "fa-IR" : "en-US",
                        )}{" "}
                        {texts.products}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                      {factoryProducts.length}
                    </span>
                    {expandedFactories[factoryName] ? (
                      <FiChevronUp size={18} className="text-gray-400" />
                    ) : (
                      <FiChevronDown size={18} className="text-gray-400" />
                    )}
                  </div>
                </button>

                {/* جدول محصولات */}
                {expandedFactories[factoryName] && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50 border-y border-gray-200">
                          <th className="px-3 py-3 text-center font-semibold text-gray-600 w-12">
                            {texts.row}
                          </th>
                          {activeColumns.map((col) => (
                            <th
                              key={col}
                              onClick={() => handleSort(col)}
                              className="px-3 py-3 font-semibold text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors whitespace-nowrap"
                            >
                              <div
                                className={`flex items-center gap-1 ${
                                  isRTL ? "justify-start" : "justify-start"
                                }`}
                              >
                                <span>{translateColumn(col)}</span>
                                {renderSortIcon(col)}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {factoryProducts.map((product, idx) => (
                          <tr
                            key={product._id || idx}
                            className="border-b border-gray-50 hover:bg-blue-50/40 transition-colors"
                          >
                            {/* ردیف */}
                            <td className="px-3 py-3 text-center text-gray-400 font-mono text-xs">
                              {(idx + 1).toLocaleString(
                                language === "fa" ? "fa-IR" : "en-US",
                              )}
                            </td>

                            {/* سلول‌های داینامیک */}
                            {activeColumns.map((col) => {
                              // ستون قیمت
                              if (col === "قیمت (تومان)") {
                                const priceData = formatPrice(
                                  product.price,
                                  product.is_contact_price,
                                );
                                return (
                                  <td key={col} className="px-3 py-3">
                                    {priceData.isContact ? (
                                      <span className="inline-flex items-center gap-1 text-orange-600 font-medium">
                                        <FiPhone size={13} />
                                        {priceData.text}
                                      </span>
                                    ) : (
                                      <span className="font-bold text-gray-800">
                                        {priceData.text}
                                        <span className="text-[10px] text-gray-400 font-normal mr-1 ml-1">
                                          {texts.toman}
                                        </span>
                                      </span>
                                    )}
                                  </td>
                                );
                              }

                              // ستون تغییر
                              if (col === "تغییر") {
                                return (
                                  <td
                                    key={col}
                                    className="px-3 py-3 text-center"
                                  >
                                    {renderTrend(product)}
                                  </td>
                                );
                              }

                              // بقیه ستون‌ها
                              const value = getCellValue(product, col);
                              return (
                                <td
                                  key={col}
                                  className="px-3 py-3 text-gray-700 whitespace-nowrap"
                                >
                                  {value || "-"}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ),
          )
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
