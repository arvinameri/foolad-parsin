import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { getProducts } from "../../api/products"; // اتصال واقعی به API
import { ArrowRight, ArrowLeft, Eye, Loader2, AlertCircle } from "lucide-react";

export default function FeaturedProducts() {
  const { t, isRTL, language } = useLanguage();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // آدرس پایه برای تصاویر
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // Fetch Featured Products
  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        setLoading(true);
        // دریافت محصولات (می‌توانید پارامتر featured=true اضافه کنید اگر در بک‌ند پیاده‌سازی شده)
        // فعلاً ۴ محصول آخر را می‌گیریم
        const data = await getProducts();
        const allProducts = Array.isArray(data) ? data : data.products || [];

        // فیلتر کردن محصولات ویژه (اگر فیلد featured در دیتابیس دارید) یا فقط ۴ تای اول
        // const featured = allProducts.filter(p => p.featured).slice(0, 4);
        const featured = allProducts.slice(0, 4);

        setProducts(featured);
      } catch (err) {
        console.error("Failed to fetch products:", err);
        setError("Unable to load products at the moment.");
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, []);

  // Helper: دریافت نام ترجمه شده
  const getProductName = (product) => {
    if (!product) return "";
    if (language === "fa") return product.name_fa || product.name;
    if (language === "ar") return product.name_ar || product.name;
    return product.name;
  };

  // Helper: ساخت آدرس عکس
  const getImageUrl = (path) => {
    if (!path) return "https://placehold.co/600x400?text=No+Image";
    if (path.startsWith("http")) return path;
    return `${API_URL}/${path.replace(/\\/g, "/")}`;
  };

  return (
    <section className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div
          className={`flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-12 ${isRTL ? "md:flex-row-reverse text-right" : ""}`}
        >
          <div className="max-w-2xl">
            <span className="text-[#00A9CE] font-bold text-sm uppercase tracking-wider mb-2 block animate-in slide-in-from-bottom-2 fade-in duration-700">
              {t("ourProducts") || "Our Products"}
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 animate-in slide-in-from-bottom-3 fade-in duration-700">
              {t("featuredProducts") || "Featured Steel Products"}
            </h2>
          </div>

          <Link
            to="/products"
            className="animate-in slide-in-from-bottom-3 fade-in duration-700 delay-100"
          >
            <button className="group border border-[#1F4788] text-[#1F4788] hover:bg-[#1F4788] hover:text-white px-6 py-2.5 rounded-lg font-semibold transition-all duration-300 inline-flex items-center gap-2">
              {t("allProducts") || "View All Products"}
              <Arrow
                className={`h-4 w-4 transition-transform ${isRTL ? "group-hover:-translate-x-1" : "group-hover:translate-x-1"}`}
              />
            </button>
          </Link>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading ? (
            // Loading Skeletons
            Array(4)
              .fill(0)
              .map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 animate-pulse"
                >
                  <div className="h-48 w-full bg-slate-200 rounded-xl mb-4" />
                  <div className="h-6 w-3/4 bg-slate-200 rounded mb-2" />
                  <div className="h-4 w-1/2 bg-slate-200 rounded mb-4" />
                  <div className="flex justify-between mt-4">
                    <div className="h-8 w-20 bg-slate-200 rounded" />
                    <div className="h-8 w-20 bg-slate-200 rounded" />
                  </div>
                </div>
              ))
          ) : error ? (
            // Error State
            <div className="col-span-full py-12 text-center bg-white rounded-2xl border border-red-100">
              <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
              <p className="text-slate-600">{error}</p>
            </div>
          ) : products.length === 0 ? (
            // Empty State
            <div className="col-span-full py-12 text-center bg-white rounded-2xl border border-slate-100">
              <p className="text-slate-500">
                No featured products available at the moment.
              </p>
            </div>
          ) : (
            // Products List
            products.map((product, index) => (
              <div
                key={product._id || product.id}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 flex flex-col animate-in fade-in zoom-in duration-500 fill-mode-backwards"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Product Image */}
                <div className="relative h-56 overflow-hidden bg-slate-100">
                  <img
                    src={getImageUrl(product.main_image)}
                    alt={getProductName(product)}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />

                  {/* Overlay Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Grade Badge */}
                  {product.grade && (
                    <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-[#1F4788] px-3 py-1 rounded-lg text-xs font-bold shadow-sm z-10">
                      {product.grade}
                    </span>
                  )}

                  {/* Quick View Button */}
                  <div className="absolute bottom-4 left-0 right-0 flex justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0 z-20">
                    <Link to={`/product/${product._id || product.id}`}>
                      <button className="bg-white hover:bg-[#1F4788] hover:text-white text-slate-800 px-5 py-2.5 rounded-full font-semibold text-sm flex items-center gap-2 transition-colors shadow-lg">
                        <Eye className="h-4 w-4" />
                        {t("viewDetails") || "View Details"}
                      </button>
                    </Link>
                  </div>
                </div>

                {/* Product Info */}
                <div
                  className={`p-5 flex-1 flex flex-col ${isRTL ? "text-right" : ""}`}
                >
                  <h3 className="font-bold text-lg text-slate-900 mb-2 line-clamp-1 group-hover:text-[#1F4788] transition-colors">
                    {getProductName(product)}
                  </h3>

                  <div
                    className={`mt-auto pt-4 flex items-end justify-between border-t border-slate-100 ${isRTL ? "flex-row-reverse" : ""}`}
                  >
                    <div>
                      {product.price > 0 ? (
                        <>
                          <p className="text-[#1F4788] font-bold text-xl">
                            ${product.price.toLocaleString()}
                          </p>
                          <span className="text-xs text-slate-400 font-medium uppercase">
                            Per MT
                          </span>
                        </>
                      ) : (
                        <p className="text-[#1F4788] font-bold text-lg">
                          {t("callForPrice") || "Call"}
                        </p>
                      )}
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                        product.stock_level > 0
                          ? "bg-green-50 text-green-700 border border-green-100"
                          : "bg-red-50 text-red-700 border border-red-100"
                      }`}
                    >
                      {product.stock_level > 0
                        ? t("inStock") || "In Stock"
                        : t("outOfStock") || "Out of Stock"}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
