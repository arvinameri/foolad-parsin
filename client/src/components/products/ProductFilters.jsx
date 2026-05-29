import React, { useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { ChevronDown, RotateCcw, Filter, Check } from "lucide-react";

// لیست گواهینامه‌ها (می‌تواند از دیتابیس هم بیاید ولی معمولاً ثابت است)
const certificationsList = [
  "ISO 9001",
  "ISO 14001",
  "ASTM A36",
  "API 5L",
  "CE",
  "SGS",
];

const availabilityOptions = [
  { value: "inStock", label: "inStock" },
  { value: "outOfStock", label: "outOfStock" },
];

export default function ProductFilters({
  categories = [],
  filters = {},
  onFilterChange = () => {},
  onClearFilters = () => {},
  productCount = 0,
}) {
  const { t, isRTL, language } = useLanguage();

  // State for accordion sections
  const [expandedSections, setExpandedSections] = useState({
    category: true,
    price: true,
    availability: true,
    certifications: false,
  });

  // Helper to get localized text
  const getLocalizedField = (obj, field) => {
    if (!obj) return "";
    if (language === "fa") return obj[`${field}_fa`] || obj[field] || "";
    if (language === "ar") return obj[`${field}_ar`] || obj[field] || "";
    return obj[field] || "";
  };

  // Toggle accordion section
  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // Handle category change
  const handleCategoryChange = (categoryId) => {
    onFilterChange({
      ...filters,
      category: filters.category === categoryId ? "" : categoryId,
    });
  };

  // Handle price range change
  const handlePriceChange = (type, value) => {
    onFilterChange({
      ...filters,
      [type]: Math.max(0, Number(value)),
    });
  };

  // Handle availability change
  const handleAvailabilityChange = (availability) => {
    onFilterChange({
      ...filters,
      availability: filters.availability === availability ? "" : availability,
    });
  };

  // Handle certification change
  const handleCertificationChange = (cert) => {
    const current = filters.certifications || [];
    const updated = current.includes(cert)
      ? current.filter((c) => c !== cert)
      : [...current, cert];
    onFilterChange({ ...filters, certifications: updated });
  };

  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sticky top-24 ${
        isRTL ? "text-right" : "text-left"
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between mb-6 pb-4 border-b border-slate-100 ${
          isRTL ? "flex-row-reverse" : ""
        }`}
      >
        <div
          className={`flex items-center gap-2 ${isRTL ? "flex-row-reverse" : ""}`}
        >
          <Filter className="h-5 w-5 text-[#1F4788]" />
          <h3 className="font-bold text-lg text-slate-900">
            {t("filters") || "Filters"}
          </h3>
        </div>
        <button
          onClick={onClearFilters}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-red-500 hover:bg-red-50 transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t("clearFilters") || "Reset"}
        </button>
      </div>

      {/* Product Count Badge */}
      <div
        className={`mb-6 p-3 bg-blue-50 border border-blue-100 rounded-lg flex items-center justify-between ${isRTL ? "flex-row-reverse" : ""}`}
      >
        <span className="text-sm font-medium text-slate-600">
          {t("productsFound") || "Products Found"}
        </span>
        <span className="bg-[#1F4788] text-white px-2.5 py-0.5 rounded-md text-xs font-bold">
          {productCount}
        </span>
      </div>

      {/* Category Filter */}
      <div className="mb-6 border-b border-slate-100 pb-4">
        <button
          onClick={() => toggleSection("category")}
          className={`w-full flex items-center justify-between py-2 rounded-lg hover:bg-slate-50 transition-colors font-bold text-slate-800 ${
            isRTL ? "flex-row-reverse" : ""
          }`}
        >
          <span>{t("category") || "Category"}</span>
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform duration-300 ${
              expandedSections.category ? "rotate-180" : ""
            }`}
          />
        </button>

        <div
          className={`grid transition-all duration-300 ease-in-out overflow-hidden ${expandedSections.category ? "grid-rows-[1fr] opacity-100 mt-2" : "grid-rows-[0fr] opacity-0"}`}
        >
          <div className="overflow-hidden space-y-1">
            <button
              onClick={() => handleCategoryChange("")}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-between ${
                !filters.category
                  ? "bg-[#1F4788] text-white shadow-md"
                  : "text-slate-600 hover:bg-slate-50 hover:text-[#1F4788]"
              } ${isRTL ? "flex-row-reverse" : ""}`}
            >
              <span>{t("allCategories") || "All Categories"}</span>
              {!filters.category && <Check className="w-4 h-4" />}
            </button>

            {categories.map((cat) => (
              <button
                key={cat._id || cat.id}
                onClick={() => handleCategoryChange(cat._id || cat.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-between ${
                  filters.category === (cat._id || cat.id)
                    ? "bg-[#1F4788]/10 text-[#1F4788] font-bold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-[#1F4788]"
                } ${isRTL ? "flex-row-reverse" : ""}`}
              >
                <span>{getLocalizedField(cat, "name") || cat.name}</span>
                {filters.category === (cat._id || cat.id) && (
                  <Check className="w-4 h-4" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="mb-6 border-b border-slate-100 pb-4">
        <button
          onClick={() => toggleSection("price")}
          className={`w-full flex items-center justify-between py-2 rounded-lg hover:bg-slate-50 transition-colors font-bold text-slate-800 ${
            isRTL ? "flex-row-reverse" : ""
          }`}
        >
          <span>
            {t("priceRange") || "Price Range"}{" "}
            <span className="text-xs font-normal text-slate-400 ml-1">
              (USD)
            </span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform duration-300 ${
              expandedSections.price ? "rotate-180" : ""
            }`}
          />
        </button>

        <div
          className={`grid transition-all duration-300 ease-in-out overflow-hidden ${expandedSections.price ? "grid-rows-[1fr] opacity-100 mt-4" : "grid-rows-[0fr] opacity-0"}`}
        >
          <div className="overflow-hidden space-y-4 px-1">
            {/* Visual Slider Bar */}
            <div className="relative h-1.5 bg-slate-100 rounded-full w-full">
              <div className="absolute h-full bg-[#1F4788] rounded-full opacity-20 w-full"></div>
              <div
                className="absolute h-full bg-[#1F4788] rounded-full"
                style={{
                  left: `${Math.min(100, Math.max(0, ((filters.priceMin || 0) / 10000) * 100))}%`,
                  right: `${100 - Math.min(100, Math.max(0, ((filters.priceMax || 10000) / 10000) * 100))}%`,
                }}
              ></div>
            </div>

            {/* Inputs */}
            <div
              className={`flex items-center gap-3 ${isRTL ? "flex-row-reverse" : ""}`}
            >
              <div className="flex-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 mb-1 block">
                  Min
                </label>
                <div className="relative">
                  <span
                    className={`absolute top-1/2 -translate-y-1/2 text-slate-400 text-xs ${isRTL ? "right-2" : "left-2"}`}
                  >
                    $
                  </span>
                  <input
                    type="number"
                    min="0"
                    max={filters.priceMax || 10000}
                    value={filters.priceMin || ""}
                    onChange={(e) =>
                      handlePriceChange("priceMin", e.target.value)
                    }
                    placeholder="0"
                    className={`w-full py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1F4788]/20 focus:border-[#1F4788] transition-all ${isRTL ? "pr-5 pl-2" : "pl-5 pr-2"}`}
                  />
                </div>
              </div>
              <div className="flex-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 mb-1 block">
                  Max
                </label>
                <div className="relative">
                  <span
                    className={`absolute top-1/2 -translate-y-1/2 text-slate-400 text-xs ${isRTL ? "right-2" : "left-2"}`}
                  >
                    $
                  </span>
                  <input
                    type="number"
                    min={filters.priceMin || 0}
                    max="50000"
                    value={filters.priceMax || ""}
                    onChange={(e) =>
                      handlePriceChange("priceMax", e.target.value)
                    }
                    placeholder="Max"
                    className={`w-full py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1F4788]/20 focus:border-[#1F4788] transition-all ${isRTL ? "pr-5 pl-2" : "pl-5 pr-2"}`}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Availability Filter */}
      <div className="mb-6 border-b border-slate-100 pb-4">
        <button
          onClick={() => toggleSection("availability")}
          className={`w-full flex items-center justify-between py-2 rounded-lg hover:bg-slate-50 transition-colors font-bold text-slate-800 ${
            isRTL ? "flex-row-reverse" : ""
          }`}
        >
          <span>{t("availability") || "Availability"}</span>
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform duration-300 ${
              expandedSections.availability ? "rotate-180" : ""
            }`}
          />
        </button>

        <div
          className={`grid transition-all duration-300 ease-in-out overflow-hidden ${expandedSections.availability ? "grid-rows-[1fr] opacity-100 mt-2" : "grid-rows-[0fr] opacity-0"}`}
        >
          <div className="overflow-hidden space-y-1">
            <button
              onClick={() => handleAvailabilityChange("")}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm ${
                !filters.availability
                  ? "text-[#1F4788] bg-[#1F4788]/5 font-bold"
                  : "text-slate-600 hover:bg-slate-50"
              } ${isRTL ? "flex-row-reverse" : ""}`}
            >
              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center ${!filters.availability ? "border-[#1F4788]" : "border-slate-300"}`}
              >
                {!filters.availability && (
                  <div className="w-2 h-2 rounded-full bg-[#1F4788]"></div>
                )}
              </div>
              {t("all") || "All"}
            </button>

            {availabilityOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handleAvailabilityChange(option.value)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm ${
                  filters.availability === option.value
                    ? "text-[#1F4788] bg-[#1F4788]/5 font-bold"
                    : "text-slate-600 hover:bg-slate-50"
                } ${isRTL ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${filters.availability === option.value ? "border-[#1F4788]" : "border-slate-300"}`}
                >
                  {filters.availability === option.value && (
                    <div className="w-2 h-2 rounded-full bg-[#1F4788]"></div>
                  )}
                </div>
                {t(option.label) || option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Certifications Filter (Checkbox List) */}
      <div>
        <button
          onClick={() => toggleSection("certifications")}
          className={`w-full flex items-center justify-between py-2 rounded-lg hover:bg-slate-50 transition-colors font-bold text-slate-800 ${
            isRTL ? "flex-row-reverse" : ""
          }`}
        >
          <span>{t("certifications") || "Certifications"}</span>
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform duration-300 ${
              expandedSections.certifications ? "rotate-180" : ""
            }`}
          />
        </button>

        <div
          className={`grid transition-all duration-300 ease-in-out overflow-hidden ${expandedSections.certifications ? "grid-rows-[1fr] opacity-100 mt-2" : "grid-rows-[0fr] opacity-0"}`}
        >
          <div className="overflow-hidden space-y-1">
            {certificationsList.map((cert) => {
              const isChecked = (filters.certifications || []).includes(cert);
              return (
                <button
                  key={cert}
                  onClick={() => handleCertificationChange(cert)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm group ${isRTL ? "flex-row-reverse" : ""}`}
                >
                  <div
                    className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                      isChecked
                        ? "bg-[#1F4788] border-[#1F4788]"
                        : "border-slate-300 group-hover:border-[#1F4788]"
                    }`}
                  >
                    {isChecked && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <span
                    className={`${isChecked ? "text-slate-900 font-medium" : "text-slate-600"}`}
                  >
                    {cert}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
