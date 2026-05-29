import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CATEGORIES } from "../../data/categoriesData";
import { useLanguage } from "../../context/LanguageContext";
import AuthContext from "../../context/AuthContext";
import {
  useContext,
  useMemo,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import LanguageSelector from "../common/LanguageSelector";
import * as FaIcons from "react-icons/fa";
import { FaIndustry, FaRuler, FaLayerGroup } from "react-icons/fa";
import {
  FiPhoneCall,
  FiSearch,
  FiLogOut,
  FiSettings,
  FiX,
  FiLoader,
} from "react-icons/fi";
import { searchProducts } from "../../api/products";
import useDebounce from "../../hooks/useDebounce";

// ========== لیست slug هایی که باید از منو حذف شوند ==========
const EXCLUDED_SLUGS = new Set([
  "steel-angle",
  "steel-channel",
  "t-bar",
  "steel-stud",
  "welded-mesh",
  "circular-barbed",
  "razor-wire",
  "linear-barbed",
  "double-bent-post",
  "single-bent-post",
  "simple-fence",
  "binding-wire",
  "steel-truss",
  "zigzag",
  "alloy-ingot",
  "billet",
  "bloom",
  "slab",
  "scrap",
  "angle-channel",
  "barbed-wire",
  "fence-post",
]);

/**
 * به‌صورت بازگشتی آیتم‌هایی که slug آن‌ها در لیست سیاه است را
 * از درخت دسته‌بندی‌ها حذف می‌کند.
 */
function filterCategories(categories) {
  return categories
    .filter((cat) => !EXCLUDED_SLUGS.has(cat.slug))
    .map((cat) => {
      if (cat.children) {
        const filteredChildren = filterCategories(cat.children);
        return {
          ...cat,
          children: filteredChildren.length > 0 ? filteredChildren : undefined,
        };
      }
      return cat;
    });
}

export default function Header() {
  const { t, isRTL, language } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useContext(AuthContext);

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // -------- تابع کمکی سه‌زبانه --------
  const txt = (fa, en, ar) => {
    if (language === "en") return en;
    if (language === "ar") return ar;
    return fa;
  };

  // -------- فیلتر دسته‌بندی‌ها --------
  const filteredCategories = useMemo(() => filterCategories(CATEGORIES), []);

  // ════════════════════════════════════════════════════════
  //  🔍 State و Logic جستجوی حرفه‌ای
  // ════════════════════════════════════════════════════════
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searchCategories, setSearchCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const debouncedQuery = useDebounce(query, 300);

  // ─── فراخوانی API ───
  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.trim().length < 1) {
      setResults([]);
      setSearchCategories([]);
      setTotal(0);
      setIsOpen(false);
      return;
    }

    let cancelled = false;

    const fetchResults = async () => {
      setLoading(true);
      try {
        const res = await searchProducts(debouncedQuery, { limit: 10 });
        if (!cancelled && res.success) {
          setResults(res.data || []);
          setSearchCategories(res.categories || []);
          setTotal(res.total || 0);
          setIsOpen(true);
          setActiveIndex(-1);
        }
      } catch (err) {
        console.error("Search error:", err);
        if (!cancelled) {
          setResults([]);
          setSearchCategories([]);
          setTotal(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchResults();
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  // ─── کلیک بیرون → بستن ───
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ─── ناوبری با کیبورد ───
  const handleKeyDown = (e) => {
    const totalItems = searchCategories.length + results.length;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev < totalItems - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : totalItems - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < searchCategories.length) {
        navigateToCategory(searchCategories[activeIndex].slug);
      } else if (activeIndex >= searchCategories.length) {
        const product = results[activeIndex - searchCategories.length];
        if (product) navigateToProduct(product);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  // ─── ناوبری‌ها ───
  const navigateToCategory = (slug) => {
    setIsOpen(false);
    setQuery("");
    navigate(`/category/${slug}`);
  };

  const navigateToProduct = (product) => {
    setIsOpen(false);
    setQuery("");
    // کاربر را به صفحه دسته‌بندی آن محصول می‌بریم
    if (product.categorySlug) {
      navigate(`/category/${product.categorySlug}`);
    }
  };

  // ─── پاک‌سازی ───
  const clearSearch = () => {
    setQuery("");
    setResults([]);
    setSearchCategories([]);
    setTotal(0);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  // ─── فرمت قیمت ───
  const formatPrice = (product) => {
    const price = product.priceOverride || product.price;
    if (!price || price === 0) return txt("تماس بگیرید", "Call", "اتصل");
    return new Intl.NumberFormat(language === "en" ? "en-US" : "fa-IR").format(
      price,
    );
  };

  // ─── هایلایت کلمه سرچ ───
  const highlightMatch = (text) => {
    if (!text || !query.trim()) return text;
    const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const parts = String(text).split(new RegExp(`(${escaped})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === query.trim().toLowerCase() ? (
        <mark key={i} className="bg-yellow-200 text-gray-900 rounded-sm px-0.5">
          {part}
        </mark>
      ) : (
        part
      ),
    );
  };

  return (
    <header
      className="bg-white relative z-50 font-sans shadow-sm"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/* ══════════════════ بخش بالایی هدر ══════════════════ */}
      <div className="container mx-auto px-4 py-3 flex flex-col lg:flex-row justify-between items-center gap-5">
        {/* ─────── لوگو + نام برند ─────── (بدون تغییر) */}
        <Link to="/" className="flex items-center gap-4 shrink-0 group">
          <img
            src="/logo/foolad-parsin-logo.png"
            alt={txt("فولاد پارسین", "Foolad Parsin", "فولاد بارسين")}
            className="w-16 h-16 sm:w-[76px] sm:h-[76px] object-contain group-hover:scale-105 transition-transform duration-300"
            loading="eager"
          />
          <div className="flex flex-col justify-center">
            <span className="text-[22px] sm:text-[26px] font-extrabold text-gray-800 tracking-tight leading-tight">
              {language === "en" ? (
                <>
                  Foolad <span className="text-[#1e3a8a]">Parsin</span>
                </>
              ) : language === "ar" ? (
                <>
                  فولاد <span className="text-[#1e3a8a]">بارسین</span>
                </>
              ) : (
                <>
                  فولاد <span className="text-[#1e3a8a]">پارسین</span>
                </>
              )}
            </span>
            <span className="text-[10.5px] sm:text-[11.5px] text-gray-400 font-bold tracking-[0.08em] mt-0.5">
              {txt(
                "مرجع تخصصی آهن‌آلات",
                "Steel Specialized Reference",
                "المرجع المتخصص للصلب",
              )}
            </span>
          </div>
        </Link>

        {/* ─────── 🔍 نوار جستجوی حرفه‌ای ─────── */}
        <div ref={containerRef} className="flex-grow w-full max-w-2xl relative">
          <div className="relative flex items-center w-full bg-gray-50 border border-gray-200/80 hover:border-blue-300 rounded-full p-1.5 transition-all duration-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100 focus-within:border-blue-400 focus-within:shadow-[0_10px_30px_rgba(30,58,138,0.08)] group">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => {
                if (results.length > 0 || searchCategories.length > 0)
                  setIsOpen(true);
              }}
              onKeyDown={handleKeyDown}
              placeholder={txt(
                "نام محصول، دسته‌بندی یا کارخانه را جستجو کنید...",
                "Search for products (e.g. Rebar, IPE)...",
                "ابحث عن المنتجات (مثل حديد التسليح، IPE)...",
              )}
              className="w-full bg-transparent border-none py-2.5 px-5 text-[14px] font-medium text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-0"
              autoComplete="off"
            />

            {/* آیکون loading / clear */}
            {query && (
              <button
                onClick={clearSearch}
                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                tabIndex={-1}
              >
                {loading ? (
                  <FiLoader className="text-lg animate-spin text-blue-500" />
                ) : (
                  <FiX className="text-lg" />
                )}
              </button>
            )}

            <button className="bg-[#1e3a8a] text-white h-11 px-7 flex items-center justify-center gap-2 rounded-full hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg whitespace-nowrap">
              <FiSearch className="text-lg" />
              <span className="hidden sm:inline text-sm font-bold tracking-wide">
                {txt("جستجو", "Search", "بحث")}
              </span>
            </button>
          </div>

          {/* ── Dropdown نتایج ── */}
          {isOpen && (results.length > 0 || searchCategories.length > 0) && (
            <div
              className={`absolute ${isRTL ? "right-0" : "left-0"} top-full mt-2 w-full bg-white border border-gray-200 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.15)] z-[9999] overflow-hidden`}
            >
              {/* دسته‌بندی‌های مرتبط */}
              {searchCategories.length > 0 && (
                <div className="border-b border-gray-100">
                  <div className="px-5 py-2.5 bg-gray-50">
                    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                      <FaLayerGroup className="text-blue-500" />
                      {txt("دسته‌بندی‌ها", "Categories", "الفئات")}
                    </span>
                  </div>
                  {searchCategories.map((cat, idx) => (
                    <button
                      key={cat.slug}
                      onClick={() => navigateToCategory(cat.slug)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`w-full flex items-center justify-between px-5 py-3 text-sm transition-all duration-150 ${
                        activeIndex === idx
                          ? "bg-blue-50 text-[#1e3a8a]"
                          : "hover:bg-gray-50 text-gray-700"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                          <FaLayerGroup className="text-blue-600 text-xs" />
                        </div>
                        <div className={isRTL ? "text-right" : "text-left"}>
                          <div className="font-bold text-[13px]">
                            {highlightMatch(cat.title)}
                          </div>
                          {cat.level1 && (
                            <div className="text-[11px] text-gray-400 mt-0.5">
                              {cat.level1}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className="bg-blue-100 text-blue-700 text-[11px] font-bold px-2.5 py-1 rounded-full">
                        {cat.count} {txt("محصول", "items", "منتج")}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* محصولات */}
              {results.length > 0 && (
                <div>
                  <div className="px-5 py-2.5 bg-gray-50">
                    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                      <FiSearch className="text-green-500" />
                      {txt("محصولات", "Products", "المنتجات")}
                    </span>
                  </div>
                  <div className="max-h-[350px] overflow-y-auto overscroll-contain">
                    {results.map((product, idx) => {
                      const itemIndex = searchCategories.length + idx;
                      return (
                        <button
                          key={product._id}
                          onClick={() => navigateToProduct(product)}
                          onMouseEnter={() => setActiveIndex(itemIndex)}
                          className={`w-full flex items-center justify-between px-5 py-3 text-sm transition-all duration-150 border-b border-gray-50 last:border-b-0 ${
                            activeIndex === itemIndex
                              ? "bg-blue-50"
                              : "hover:bg-gray-50"
                          }`}
                        >
                          <div
                            className={`flex-1 ${isRTL ? "text-right" : "text-left"}`}
                          >
                            <div className="font-bold text-gray-800 text-[13px] leading-relaxed">
                              {highlightMatch(product.name)}
                            </div>
                            <div className="flex items-center gap-3 mt-1 flex-wrap">
                              {product.factory && (
                                <span className="flex items-center gap-1 text-[11px] text-gray-500">
                                  <FaIndustry className="text-[9px] text-orange-400" />
                                  {highlightMatch(product.factory)}
                                </span>
                              )}
                              {product.size && (
                                <span className="flex items-center gap-1 text-[11px] text-gray-500">
                                  <FaRuler className="text-[9px] text-purple-400" />
                                  {highlightMatch(product.size)}
                                </span>
                              )}
                              {product.thickness && (
                                <span className="text-[11px] text-gray-400">
                                  {txt("ضخامت:", "T:", "السماكة:")}{" "}
                                  {product.thickness}
                                </span>
                              )}
                              {product.grade && (
                                <span className="text-[11px] text-gray-400">
                                  {product.grade}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* قیمت */}
                          <div
                            className={`shrink-0 ${isRTL ? "mr-4 text-left" : "ml-4 text-right"}`}
                          >
                            <div
                              className={`font-extrabold text-[13px] ${
                                product.priceOverride || product.price
                                  ? "text-green-600"
                                  : "text-gray-400"
                              }`}
                            >
                              {formatPrice(product)}
                            </div>
                            {(product.priceOverride || product.price) > 0 && (
                              <div className="text-[10px] text-gray-400 mt-0.5">
                                {txt("تومان", "IRR", "تومان")}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* شورتکات‌های کیبورد */}
              <div className="px-5 py-2 bg-gray-50 border-t border-gray-100 flex items-center gap-4 text-[10px] text-gray-400">
                <span className="flex items-center gap-1">
                  <kbd className="bg-white border border-gray-200 rounded px-1.5 py-0.5 font-mono text-[9px]">
                    ↑↓
                  </kbd>
                  {txt("انتخاب", "Navigate", "تنقل")}
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="bg-white border border-gray-200 rounded px-1.5 py-0.5 font-mono text-[9px]">
                    Enter
                  </kbd>
                  {txt("باز کردن", "Open", "افتح")}
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="bg-white border border-gray-200 rounded px-1.5 py-0.5 font-mono text-[9px]">
                    Esc
                  </kbd>
                  {txt("بستن", "Close", "إغلاق")}
                </span>
              </div>
            </div>
          )}

          {/* حالت بدون نتیجه */}
          {isOpen &&
            query.trim().length >= 1 &&
            !loading &&
            results.length === 0 &&
            searchCategories.length === 0 && (
              <div
                className={`absolute ${isRTL ? "right-0" : "left-0"} top-full mt-2 w-full bg-white border border-gray-200 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.15)] z-[9999] overflow-hidden`}
              >
                <div className="flex flex-col items-center justify-center py-10 px-5">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <FiSearch className="text-2xl text-gray-400" />
                  </div>
                  <p className="text-gray-600 font-bold text-sm">
                    {txt(
                      `نتیجه‌ای برای «${query}» یافت نشد`,
                      `No results found for "${query}"`,
                      `لم يتم العثور على نتائج لـ "${query}"`,
                    )}
                  </p>
                  <p className="text-gray-400 text-xs mt-2">
                    {txt(
                      "نام محصول، سایز، کارخانه یا نوع محصول را جستجو کنید",
                      "Try searching by product name, size, factory or type",
                      "حاول البحث باسم المنتج أو الحجم أو المصنع أو النوع",
                    )}
                  </p>
                </div>
              </div>
            )}
        </div>

        {/* ─────── تماس، پشتیبانی، انتخاب زبان و احراز هویت ─────── (بدون تغییر) */}
        <div className="hidden lg:flex items-center gap-5 shrink-0">
          <LanguageSelector />

          <div className="h-8 w-px bg-gray-200"></div>

          {/* بخش کاربری / ادمین */}
          {user && (
            <>
              <div className="flex items-center gap-3">
                {user.role === "admin" && (
                  <Link
                    to="/admin/dashboard"
                    className="flex items-center gap-2 bg-yellow-500 text-gray-900 px-4 py-2 rounded-md font-bold text-sm hover:bg-yellow-400 transition-colors shadow-sm"
                  >
                    <FiSettings className="text-lg" />
                    <span>
                      {txt("پنل مدیریت", "Admin Panel", "لوحة الإدارة")}
                    </span>
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-gray-600 hover:text-red-600 font-semibold text-sm transition-colors"
                >
                  <FiLogOut className="text-lg" />
                  <span>{txt("خروج", "Logout", "تسجيل الخروج")}</span>
                </button>
              </div>
              <div className="h-8 w-px bg-gray-200"></div>
            </>
          )}

          <div className="flex items-center gap-3.5 group cursor-pointer">
            <div
              className={`text-${isRTL ? "left" : "right"} flex flex-col justify-center`}
            >
              <span className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider mb-0.5 group-hover:text-blue-600 transition-colors">
                {txt("پشتیبانی و فروش", "Sales & Support", "المبيعات والدعم")}
              </span>
              <span
                className="text-lg font-extrabold text-gray-800 tracking-wider group-hover:text-[#1e3a8a] transition-colors"
                dir="ltr"
              >
                021-12345678
              </span>
            </div>
            <div className="relative w-11 h-11 bg-blue-50 border border-blue-100 rounded-full flex items-center justify-center group-hover:bg-[#1e3a8a] group-hover:text-white transition-all duration-300 shadow-sm">
              <div className="absolute inset-0 rounded-full bg-blue-400/20 animate-ping opacity-0 group-hover:opacity-100"></div>
              <FiPhoneCall className="text-lg text-blue-600 group-hover:text-white relative z-10 transition-colors" />
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════ نوار پایین هدر (منوها) ══════════════════ (بدون تغییر) */}
      <nav className="bg-[#4b4b4b] text-white shadow-md relative z-40">
        <div className="container mx-auto px-4">
          <ul className="flex flex-wrap items-center w-full">
            {/* دکمه دسته‌بندی محصولات */}
            <li className="relative group">
              <div className="bg-[#1e3a8a] text-white px-7 py-3.5 flex items-center gap-3 cursor-pointer text-sm font-bold shadow-lg transition-all duration-300 hover:bg-blue-800">
                <FaIcons.FaBars className="text-base" />
                <span className="tracking-wide">{t("categories")}</span>
                <FaIcons.FaAngleDown
                  className={`text-xs ${isRTL ? "mr-2" : "ml-2"} group-hover:rotate-180 transition-transform duration-500`}
                />
              </div>

              {/* منوی سطح ۱ */}
              <ul
                className={`absolute ${isRTL ? "right-0" : "left-0"} top-full w-64 bg-white border border-gray-100 shadow-[0_15px_40px_rgba(0,0,0,0.12)] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 rounded-b-xl ${isRTL ? "rounded-tl-xl" : "rounded-tr-xl"} flex flex-col py-2`}
              >
                {filteredCategories.map((cat) => (
                  <li key={cat.id} className="relative group/sub text-gray-800">
                    <Link
                      to={`/category/${cat.slug}`}
                      className={`flex items-center justify-between px-5 py-3 text-[14.5px] text-gray-700 hover:bg-blue-50 hover:text-[#1e3a8a] transition-all duration-300 font-bold ${isRTL ? "border-r-4" : "border-l-4"} border-transparent ${isRTL ? "hover:border-r-[#1e3a8a]" : "hover:border-l-[#1e3a8a]"}`}
                    >
                      <span>{t(cat.tKey)}</span>
                      {cat.children && (
                        <FaIcons.FaAngleLeft
                          className={`text-[10px] text-gray-400 group-hover/sub:text-[#1e3a8a] transition-colors ${!isRTL && "rotate-180"}`}
                        />
                      )}
                    </Link>
                    {/* منوی سطح ۲ */}
                    {cat.children && (
                      <ul
                        className={`absolute ${isRTL ? "right-[calc(100%-4px)]" : "left-[calc(100%-4px)]"} top-0 w-60 bg-white border border-gray-100 shadow-[0_15px_40px_rgba(0,0,0,0.12)] opacity-0 invisible group-hover/sub:opacity-100 group-hover/sub:visible transition-all duration-300 min-h-full rounded-xl flex flex-col py-2`}
                      >
                        {cat.children.map((child, index) => (
                          <li key={index} className="relative group/subsub">
                            <Link
                              to={`/category/${child.slug}`}
                              className={`flex items-center justify-between px-5 py-3 text-[14px] text-gray-600 hover:bg-blue-50 hover:text-[#1e3a8a] transition-all duration-300 font-semibold ${isRTL ? "border-r-4" : "border-l-4"} border-transparent hover:border-blue-500`}
                            >
                              <span>{t(child.tKey)}</span>
                              {child.children && (
                                <FaIcons.FaAngleLeft
                                  className={`text-[10px] text-gray-400 group-hover/subsub:text-blue-500 transition-colors ${!isRTL && "rotate-180"}`}
                                />
                              )}
                            </Link>

                            {/* منوی سطح ۳ */}
                            {child.children && (
                              <ul
                                className={`absolute ${isRTL ? "right-[calc(100%-4px)]" : "left-[calc(100%-4px)]"} top-0 w-52 bg-white border border-gray-100 shadow-[0_15px_40px_rgba(0,0,0,0.12)] opacity-0 invisible group-hover/subsub:opacity-100 group-hover/subsub:visible transition-all duration-300 min-h-full rounded-xl flex flex-col py-2`}
                              >
                                {child.children.map((subChild, subIndex) => (
                                  <li key={subIndex}>
                                    <Link
                                      to={`/category/${subChild.slug}`}
                                      className={`block px-5 py-2.5 text-[13.5px] text-gray-500 hover:bg-gray-50 hover:text-[#1e3a8a] transition-all duration-300 ${isRTL ? "border-r-4" : "border-l-4"} border-transparent hover:border-blue-400 font-medium`}
                                    >
                                      {t(subChild.tKey)}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </li>

            {/* لینک‌های هدر */}
            <li
              className={`flex-1 flex justify-between items-center ${isRTL ? "pr-6" : "pl-6"}`}
            >
              <ul className="flex items-center gap-7 text-[14.5px] font-bold">
                <li>
                  <Link
                    to="/blog"
                    className={`hover:text-yellow-400 transition-colors duration-200 py-3.5 inline-block ${isActive("/blog") ? "text-yellow-400" : "text-gray-100"}`}
                  >
                    {txt("دانشنامه", "Encyclopedia", "الموسوعة")}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about"
                    className={`hover:text-yellow-400 transition-colors duration-200 py-3.5 inline-block ${isActive("/about") ? "text-yellow-400" : "text-gray-100"}`}
                  >
                    {txt("درباره ما", "About Us", "من نحن")}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    className={`hover:text-yellow-400 transition-colors duration-200 py-3.5 inline-block ${isActive("/contact") ? "text-yellow-400" : "text-gray-100"}`}
                  >
                    {txt("تماس با ما", "Contact Us", "اتصل بنا")}
                  </Link>
                </li>
              </ul>

              {/* دکمه خرید و مشاوره */}
              <div className={`py-2 ${isRTL ? "pl-2" : "pr-2"}`}>
                <Link
                  to="/quote-request"
                  className="bg-[#1e3a8a] text-white px-5 py-2.5 flex items-center gap-2 rounded-md hover:bg-blue-800 transition-all duration-300 text-[14px] font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5"
                >
                  <FaIcons.FaShoppingCart className="text-base" />
                  <span>
                    {txt(
                      "درخواست خرید و مشاوره",
                      "Purchase & Consultation",
                      "طلب شراء واستشارة",
                    )}
                  </span>
                </Link>
              </div>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
