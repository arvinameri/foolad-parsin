// client/src/pages/public/Products.jsx

import React, { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { CATEGORIES, findChildBySlug } from "../../data/categoriesData";

const API = "http://localhost:5000/api";

const formatPrice = (price) => {
  if (!price && price !== 0) return "-";
  return Number(price).toLocaleString("fa-IR");
};

const Products = () => {
  const { slug } = useParams();

  const parentCategory = CATEGORIES.find((c) => c.slug === slug);
  const childInfo = !parentCategory ? findChildBySlug(slug) : null;

  const category = parentCategory || childInfo?.parent;
  const currentChild = childInfo?.child || null;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const endpoint = parentCategory
          ? `${API}/products/parent/${slug}`
          : `${API}/products/category/${slug}`;

        const res = await axios.get(endpoint);
        const data = res.data?.data || res.data || [];
        setProducts(Array.isArray(data) ? data : []);
        setLastUpdate(new Date());
      } catch (err) {
        console.log("خطا در دریافت:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [slug, parentCategory]);

  const filteredProducts = useMemo(() => {
    if (!search) return products;
    return products.filter(
      (p) => p.name?.includes(search) || p.factory?.includes(search),
    );
  }, [products, search]);

  // ─── دسته پیدا نشد ──────────────────────────────────────────────
  if (!category) {
    return (
      <div className="container mx-auto py-20 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-2xl font-bold mb-4">دسته‌بندی پیدا نشد</h1>
        <p className="text-gray-500 mb-6">
          آدرس وارد شده معتبر نیست یا دسته‌بندی حذف شده است.
        </p>
        <Link
          to="/"
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          بازگشت به خانه
        </Link>
      </div>
    );
  }

  // ─── رندر اصلی ──────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* بردکرامب */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-3">
          <nav className="flex items-center gap-2 text-sm text-gray-500">
            <Link to="/" className="hover:text-blue-600">
              🏠 خانه
            </Link>
            <span>‹</span>
            {currentChild ? (
              <>
                <Link
                  to={`/products/${category.slug}`}
                  className="hover:text-blue-600"
                >
                  {category.name}
                </Link>
                <span>‹</span>
                <span className="text-gray-800 font-medium">
                  {currentChild.name}
                </span>
              </>
            ) : (
              <span className="text-gray-800 font-medium">{category.name}</span>
            )}
          </nav>
        </div>
      </div>

      {/* هدر صفحه */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                📊 قیمت {currentChild ? currentChild.name : category.name}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {category.description || "لیست قیمت روز محصولات"}
              </p>
              {lastUpdate && (
                <p className="text-xs text-gray-400 mt-2">
                  🕐 آخرین بروزرسانی:{" "}
                  {lastUpdate.toLocaleTimeString("fa-IR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              )}
            </div>
            <button
              onClick={() => window.location.reload()}
              disabled={loading}
              className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 text-sm font-medium"
            >
              {loading ? "⏳ در حال بارگذاری..." : "🔄 بروزرسانی"}
            </button>
          </div>

          {/* تب‌های زیردسته */}
          {parentCategory &&
            category.children &&
            category.children.length > 0 && (
              <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
                {category.children.map((child) => (
                  <Link
                    key={child.slug}
                    to={`/products/${child.slug}`}
                    className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      slug === child.slug
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {child.name}
                  </Link>
                ))}
              </div>
            )}
        </div>
      </div>

      {/* جستجو */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-xs">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="🔍 جستجو در نتایج..."
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 bg-white"
            />
          </div>
          <span className="text-sm text-gray-400">
            {filteredProducts.length} محصول
          </span>
        </div>
      </div>

      {/* جدول محصولات */}
      <div className="container mx-auto px-4 pb-20">
        {loading ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm">
            <div className="text-4xl mb-3 animate-pulse">⏳</div>
            <p className="text-gray-500">در حال بارگذاری محصولات...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-gray-500 font-medium">محصولی پیدا نشد</p>
            <p className="text-gray-400 text-sm mt-1">
              داده‌ای برای این دسته‌بندی ثبت نشده است.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {/* هدر جدول */}
            <div className="hidden md:grid grid-cols-12 gap-2 bg-gray-50 px-4 py-3 text-xs font-bold text-gray-500 border-b">
              <div className="col-span-1 text-center">#</div>
              <div className="col-span-4">محصول</div>
              <div className="col-span-2">کارخانه</div>
              <div className="col-span-1 text-center">سایز</div>
              <div className="col-span-2 text-center">قیمت (تومان)</div>
              <div className="col-span-2 text-center">تغییر</div>
            </div>

            {/* ردیف‌های جدول */}
            {filteredProducts.map((product, index) => {
              const change = product.priceChange || 0;
              const isUp = change > 0;
              const isDown = change < 0;

              return (
                <div
                  key={product._id || index}
                  className="grid grid-cols-12 gap-2 px-4 py-3 items-center border-b border-gray-50 hover:bg-blue-50/30 transition-colors text-sm"
                >
                  {/* شماره ردیف */}
                  <div className="col-span-1 text-center text-gray-400 text-xs">
                    {index + 1}
                  </div>

                  {/* نام محصول */}
                  <div className="col-span-4 font-medium text-gray-800">
                    {product.name}
                  </div>

                  {/* کارخانه */}
                  <div className="col-span-2 text-gray-500 text-xs">
                    {product.factory || "-"}
                  </div>

                  {/* سایز */}
                  <div className="col-span-1 text-center text-gray-500 text-xs">
                    {product.size || "-"}
                  </div>

                  {/* قیمت */}
                  <div className="col-span-2 text-center font-bold text-blue-700">
                    {formatPrice(product.price)}
                  </div>

                  {/* تغییر قیمت */}
                  <div className="col-span-2 text-center">
                    {change === 0 ? (
                      <span className="text-gray-400 text-xs">بدون تغییر</span>
                    ) : isUp ? (
                      <span className="text-green-600 text-xs font-medium">
                        ▲ +{formatPrice(change)}
                      </span>
                    ) : (
                      <span className="text-red-600 text-xs font-medium">
                        ▼ {formatPrice(change)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {/* فوتر جدول */}
            <div className="px-4 py-3 bg-gray-50 text-xs text-gray-400 flex items-center justify-between">
              <span>مجموع: {filteredProducts.length} محصول</span>
              {lastUpdate && (
                <span>
                  🕐{" "}
                  {lastUpdate.toLocaleDateString("fa-IR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;
