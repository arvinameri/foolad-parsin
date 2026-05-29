import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { Eye, ShoppingCart } from "lucide-react";

export default function ProductCard({ product, index = 0 }) {
  const { t, isRTL, language } = useLanguage();

  // Helper برای دریافت متن ترجمه شده
  const getLocalizedField = (obj, field) => {
    if (!obj) return "";
    if (language === "fa") return obj[`${field}_fa`] || obj[field] || "";
    if (language === "ar") return obj[`${field}_ar`] || obj[field] || "";
    return obj[field] || "";
  };

  // Helper برای آدرس عکس (اگر آدرس نسبی بود، با URL سرور ترکیب شود)
  // فرض: API_URL را از env می‌گیریم یا هاردکد می‌کنیم
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const getImageUrl = (path) => {
    if (!path) return "https://placehold.co/600x400?text=No+Image";
    if (path.startsWith("http")) return path;
    return `${API_URL}/${path.replace(/\\/g, "/")}`;
  };

  const isInStock = product.stock_level > 0;
  const stockStatus = isInStock ? "inStock" : "outOfStock";

  return (
    <div
      className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 flex flex-col h-full animate-in fade-in zoom-in duration-500 fill-mode-backwards"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {/* Product Image */}
      <div className="relative h-56 overflow-hidden bg-slate-100">
        <img
          src={getImageUrl(product.main_image)}
          alt={getLocalizedField(product, "name")}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />

        {/* Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Quick Actions - View Details Button */}
        <div className="absolute bottom-4 left-0 right-0 flex justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0 z-10">
          <Link to={`/product/${product._id || product.id}`}>
            <button className="bg-white hover:bg-[#1F4788] hover:text-white text-slate-900 rounded-full px-5 py-2.5 font-semibold text-sm shadow-lg transition-all flex items-center gap-2">
              <Eye className="h-4 w-4" />
              {t("viewDetails") || "View Details"}
            </button>
          </Link>
        </div>

        {/* Badges - Grade and Featured */}
        <div
          className={`absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none ${isRTL ? "flex-row-reverse" : ""}`}
        >
          <div className="flex gap-2">
            {product.grade && (
              <span className="bg-[#1F4788]/90 backdrop-blur-sm text-white px-3 py-1 rounded-lg text-xs font-bold shadow-md">
                {product.grade}
              </span>
            )}
          </div>

          {product.featured && (
            <span className="bg-[#00A9CE] text-white px-3 py-1 rounded-lg text-xs font-bold shadow-md uppercase tracking-wider">
              Featured
            </span>
          )}
        </div>

        {/* Stock Status Badge (Corner Ribbon style) */}
        {/* این بج می‌تواند جایگزین یا مکمل بج پایین باشد */}
      </div>

      {/* Product Info */}
      <div className={`p-5 flex-1 flex flex-col ${isRTL ? "text-right" : ""}`}>
        {/* Product Name */}
        <h3 className="font-bold text-lg text-slate-900 mb-2 line-clamp-2 group-hover:text-[#1F4788] transition-colors min-h-[3.5rem]">
          {getLocalizedField(product, "name")}
        </h3>

        {/* Quick Specs (Chips) */}
        {product.specifications && (
          <div
            className={`flex flex-wrap gap-2 mb-4 ${isRTL ? "justify-end" : ""}`}
          >
            {product.specifications.thickness && (
              <span className="text-xs bg-slate-50 border border-slate-200 text-slate-600 px-2 py-1 rounded-md font-medium">
                {product.specifications.thickness}mm
              </span>
            )}
            {product.specifications.width && (
              <span className="text-xs bg-slate-50 border border-slate-200 text-slate-600 px-2 py-1 rounded-md font-medium">
                {product.specifications.width}mm
              </span>
            )}
            {/* نمایش فقط ۲ ویژگی مهم برای شلوغ نشدن کارت */}
          </div>
        )}

        {/* Spacer to push price to bottom */}
        <div className="mt-auto"></div>

        {/* Price & Stock Row */}
        <div
          className={`flex items-end justify-between border-t border-slate-100 pt-4 mt-2 ${isRTL ? "flex-row-reverse" : ""}`}
        >
          <div>
            {product.price > 0 ? (
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 font-medium uppercase mb-0.5">
                  Price
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-[#1F4788] font-bold text-xl">
                    ${product.price.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    /MT
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-slate-500 text-sm font-medium py-1">
                {t("callForPrice") || "Call for Price"}
              </p>
            )}
          </div>

          <span
            className={`px-2.5 py-1 rounded-md text-xs font-bold border ${
              isInStock
                ? "bg-green-50 text-green-700 border-green-100"
                : "bg-red-50 text-red-700 border-red-100"
            }`}
          >
            {t(stockStatus) || (isInStock ? "In Stock" : "Out of Stock")}
          </span>
        </div>

        {/* Additional Info (Optional - Tooltip style on hover?) */}
        {product.minimum_order_quantity && (
          <p
            className={`text-xs text-slate-400 mt-2 ${isRTL ? "text-right" : ""}`}
          >
            {t("minOrder")}: {product.minimum_order_quantity} MT
          </p>
        )}
      </div>
    </div>
  );
}
