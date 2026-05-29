// client/src/components/common/SearchBox.jsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiX,
  FiLoader,
  FiArrowLeft,
  FiArrowRight,
} from "react-icons/fi";
import { FaIndustry, FaRuler, FaLayerGroup } from "react-icons/fa";
import { searchProducts } from "../../api/products";
import { useLanguage } from "../../context/LanguageContext";
import useDebounce from "../../hooks/useDebounce";

export default function SearchBox() {
  const { language, isRTL } = useLanguage();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const debouncedQuery = useDebounce(query, 300);

  // ─── ترجمه ───
  const txt = (fa, en, ar) => {
    if (language === "en") return en;
    if (language === "ar") return ar;
    return fa;
  };

  // ─── فراخوانی API ───
  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.trim().length < 1) {
      setResults([]);
      setCategories([]);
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
          setCategories(res.categories || []);
          setTotal(res.total || 0);
          setIsOpen(true);
          setActiveIndex(-1);
        }
      } catch (err) {
        console.error("Search error:", err);
        if (!cancelled) {
          setResults([]);
          setCategories([]);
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
    const totalItems = categories.length + results.length;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev < totalItems - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : totalItems - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < categories.length) {
        // کلیک روی دسته‌بندی
        navigateToCategory(categories[activeIndex].slug);
      } else if (activeIndex >= categories.length) {
        // کلیک روی محصول
        const product = results[activeIndex - categories.length];
        if (product) navigateToProduct(product);
      } else if (query.trim()) {
        // اگر هیچ آیتمی انتخاب نشده، جستجوی کامل
        navigateToSearch();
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
    navigate(`/category/${product.categorySlug}`);
  };

  const navigateToSearch = () => {
    setIsOpen(false);
    const q = query.trim();
    setQuery("");
    navigate(`/products?search=${encodeURIComponent(q)}`);
  };

  // ─── پاک‌سازی ───
  const clearSearch = () => {
    setQuery("");
    setResults([]);
    setCategories([]);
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

  const ArrowIcon = isRTL ? FiArrowLeft : FiArrowRight;

  return (
    <div ref={containerRef} className="flex-grow w-full max-w-2xl relative">
      {/* ─── Input ─── */}
      <div className="relative flex items-center w-full bg-gray-50 border border-gray-200/80 hover:border-blue-300 rounded-full p-1.5 transition-all duration-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100 focus-within:border-blue-400 focus-within:shadow-[0_10px_30px_rgba(30,58,138,0.08)] group">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (results.length > 0 || categories.length > 0) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={txt(
            "نام محصول، کارخانه، سایز یا دسته‌بندی...",
            "Product name, factory, size or category...",
            "اسم المنتج، المصنع، الحجم أو الفئة...",
          )}
          className="w-full bg-transparent border-none py-2.5 px-5 text-[14px] font-medium text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-0"
          autoComplete="off"
          dir={isRTL ? "rtl" : "ltr"}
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

        <button
          onClick={navigateToSearch}
          disabled={!query.trim()}
          className="bg-[#1e3a8a] text-white h-11 px-7 flex items-center justify-center gap-2 rounded-full hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FiSearch className="text-lg" />
          <span className="hidden sm:inline text-sm font-bold tracking-wide">
            {txt("جستجو", "Search", "بحث")}
          </span>
        </button>
      </div>

      {/* ─── Dropdown نتایج ─── */}
      {isOpen && (results.length > 0 || categories.length > 0) && (
        <div
          className={`absolute ${isRTL ? "right-0" : "left-0"} top-full mt-2 w-full bg-white border border-gray-200 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.15)] z-[9999] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200`}
        >
          {/* ── دسته‌بندی‌های مرتبط ── */}
          {categories.length > 0 && (
            <div className="border-b border-gray-100">
              <div className="px-5 py-2.5 bg-gray-50">
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                  <FaLayerGroup className="text-blue-500" />
                  {txt("دسته‌بندی‌ها", "Categories", "الفئات")}
                </span>
              </div>
              {categories.map((cat, idx) => (
                <button
                  key={cat.slug}
                  onClick={() => navigateToCategory(cat.slug)}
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
                    <div className={`text-${isRTL ? "right" : "left"}`}>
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
                  <div className="flex items-center gap-2">
                    <span className="bg-blue-100 text-blue-700 text-[11px] font-bold px-2.5 py-1 rounded-full">
                      {cat.count} {txt("محصول", "items", "منتج")}
                    </span>
                    <ArrowIcon className="text-gray-400 text-xs" />
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* ── محصولات ── */}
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
                  const itemIndex = categories.length + idx;
                  return (
                    <button
                      key={product._id}
                      onClick={() => navigateToProduct(product)}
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
                        className={`${isRTL ? "text-left" : "text-right"} shrink-0 ${isRTL ? "mr-4" : "ml-4"}`}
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

          {/* ── لینک مشاهده همه ── */}
          {total > results.length && (
            <button
              onClick={navigateToSearch}
              className="w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-gradient-to-r from-blue-50 to-indigo-50 text-[#1e3a8a] text-sm font-bold hover:from-blue-100 hover:to-indigo-100 transition-all border-t border-gray-100"
            >
              <span>
                {txt(
                  `مشاهده تمام ${total} نتیجه`,
                  `View all ${total} results`,
                  `عرض جميع ${total} نتيجة`,
                )}
              </span>
              <ArrowIcon className="text-sm" />
            </button>
          )}

          {/* ── شورتکات‌ها ── */}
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

      {/* ── حالت بدون نتیجه ── */}
      {isOpen &&
        query.trim().length >= 1 &&
        !loading &&
        results.length === 0 &&
        categories.length === 0 && (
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
  );
}
