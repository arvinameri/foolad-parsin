// client/src/components/CategoryGrid.jsx
// گرید دسته‌بندی‌ها برای صفحه اصلی — نمایش 10 دسته والد + زیردسته‌ها
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FiChevronLeft, FiArrowLeft } from "react-icons/fi";
import { CATEGORIES } from "../data/categoriesData";

const CategoryGrid = () => {
  const [hoveredParent, setHoveredParent] = useState(null);

  return (
    <section className="py-10">
      <div className="container mx-auto px-4">
        {/* عنوان سکشن */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              دسته‌بندی محصولات
            </h2>
            <p className="text-sm text-gray-400 mt-1">
              {CATEGORIES.length} دسته اصلی ·{" "}
              {CATEGORIES.reduce((s, c) => s + c.children.length, 0)} زیردسته
            </p>
          </div>
          <Link
            to="/categories"
            className="hidden sm:flex items-center gap-1 text-sm text-blue-500 hover:text-blue-700 transition-colors"
          >
            مشاهده همه
            <FiArrowLeft size={14} />
          </Link>
        </div>

        {/* گرید والدها */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isHovered = hoveredParent === cat.slug;

            return (
              <div
                key={cat.slug}
                className="relative group"
                onMouseEnter={() => setHoveredParent(cat.slug)}
                onMouseLeave={() => setHoveredParent(null)}
              >
                {/* کارت والد */}
                <Link
                  to={`/category/${cat.slug}`}
                  className="block bg-white rounded-xl border border-gray-100 p-5
                             hover:shadow-lg hover:border-gray-200 transition-all duration-200
                             text-center"
                >
                  {/* آیکون */}
                  <div
                    className="w-14 h-14 mx-auto mb-3 rounded-xl flex items-center justify-center
                               transition-transform duration-200 group-hover:scale-110"
                    style={{ backgroundColor: `${cat.color}15` }}
                  >
                    <Icon size={28} style={{ color: cat.color }} />
                  </div>

                  {/* نام */}
                  <h3 className="font-bold text-gray-800 text-sm mb-1">
                    {cat.name}
                  </h3>

                  {/* تعداد زیردسته */}
                  <span className="text-xs text-gray-400">
                    {cat.children.length} زیردسته
                  </span>
                </Link>

                {/* پاپ‌آور زیردسته‌ها — فقط دسکتاپ */}
                {isHovered && cat.children.length > 0 && (
                  <div
                    className="hidden lg:block absolute top-full right-0 mt-2 w-56 bg-white rounded-xl
                               shadow-xl border border-gray-100 py-2 z-40 animate-fadeIn"
                    onMouseEnter={() => setHoveredParent(cat.slug)}
                    onMouseLeave={() => setHoveredParent(null)}
                  >
                    {/* هدر پاپ‌آور */}
                    <div className="px-4 py-2 border-b border-gray-50 flex items-center gap-2">
                      <Icon size={16} style={{ color: cat.color }} />
                      <span className="text-sm font-bold text-gray-700">
                        {cat.name}
                      </span>
                    </div>

                    {/* لیست زیردسته‌ها */}
                    <div className="max-h-64 overflow-y-auto py-1">
                      {cat.children.map((child) => (
                        <Link
                          key={child.slug}
                          to={`/category/${child.slug}`}
                          className="flex items-center justify-between px-4 py-2 text-sm text-gray-600
                                     hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          <span>{child.name}</span>
                          <FiChevronLeft size={12} className="opacity-30" />
                        </Link>
                      ))}
                    </div>

                    {/* لینک مشاهده همه */}
                    <div className="border-t border-gray-50 px-4 py-2">
                      <Link
                        to={`/category/${cat.slug}`}
                        className="text-xs text-blue-500 hover:text-blue-700 flex items-center gap-1"
                      >
                        مشاهده همه {cat.name}
                        <FiArrowLeft size={10} />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* نمایش زیردسته‌ها در موبایل — آکاردئونی */}
        <MobileCategoryList />
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// لیست آکاردئونی برای موبایل
// ─────────────────────────────────────────────────────────────────────────────
const MobileCategoryList = () => {
  const [expanded, setExpanded] = useState(null);

  return (
    <div className="lg:hidden mt-8 space-y-2">
      <h3 className="text-sm font-bold text-gray-500 mb-3">زیردسته‌ها</h3>

      {CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const isOpen = expanded === cat.slug;

        return (
          <div
            key={cat.slug}
            className="bg-white rounded-xl border border-gray-100 overflow-hidden"
          >
            {/* هدر آکاردئون */}
            <button
              onClick={() => setExpanded(isOpen ? null : cat.slug)}
              className="w-full flex items-center gap-3 px-4 py-3 text-right"
              aria-expanded={isOpen}
            >
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: `${cat.color}15` }}
              >
                <Icon size={18} style={{ color: cat.color }} />
              </div>
              <span className="font-medium text-gray-700 text-sm">
                {cat.name}
              </span>
              <span className="text-xs text-gray-400 mr-1">
                ({cat.children.length})
              </span>
              <FiChevronLeft
                size={14}
                className={`mr-auto text-gray-400 transition-transform duration-200 ${
                  isOpen ? "-rotate-90" : ""
                }`}
              />
            </button>

            {/* بدنه آکاردئون */}
            {isOpen && (
              <div className="px-4 pb-3 pt-0">
                <div className="grid grid-cols-2 gap-1">
                  {cat.children.map((child) => (
                    <Link
                      key={child.slug}
                      to={`/category/${child.slug}`}
                      className="px-3 py-2 text-xs text-gray-600 rounded-lg
                                 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      {child.name}
                    </Link>
                  ))}
                </div>
                <Link
                  to={`/category/${cat.slug}`}
                  className="inline-flex items-center gap-1 mt-2 text-xs text-blue-500 hover:text-blue-700"
                >
                  مشاهده همه {cat.name}
                  <FiArrowLeft size={10} />
                </Link>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default CategoryGrid;
