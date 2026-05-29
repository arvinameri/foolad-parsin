// client/src/pages/public/PricePage.jsx
import { useState, useEffect, useContext, useMemo, useCallback } from "react";
import { useParams } from "react-router-dom";
import client from "../../api/axios";
import { overrideProductPrice } from "../../api/products"; // این ایمپورت برای ویرایش ادمین ضروری است
import AuthContext from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";

import {
  translateTableName,
  translateProductName,
  translateFieldValue,
} from "../../utils/productTranslator";

/* ═══════════════════════════════════════════════════════
   آیکون‌های SVG
   ═══════════════════════════════════════════════════════ */
const Icons = {
  chart: (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 13h2v8H3zm6-4h2v12H9zm6-5h2v17h-2zm6 8h2v9h-2z"
      />
    </svg>
  ),
  arrowUp: (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
    </svg>
  ),
  arrowDown: (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  ),
  minus: (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
    </svg>
  ),
  search: (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 103.5 10.5a7.5 7.5 0 0013.15 6.15z"
      />
    </svg>
  ),
  edit: (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11 5H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2v-5m-6-8l5.586-1.414a2 2 0 012.828 0l1.414 1.414a2 2 0 010 2.828L10 17H7v-3l9.586-9.586z"
      />
    </svg>
  ),
  vat: (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
      />
    </svg>
  ),
  check: (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  ),
};

/* ═══════════════════════════════════════════════════════
   دیکشنری‌های ترجمه مختص نوسان و مقادیر عمومی
   ═══════════════════════════════════════════════════════ */
const FLUCTUATION_TRANSLATIONS = {
  ثابت: { fa: "ثابت", en: "Stable", ar: "مستقر" },
  "تماس بگیرید": { fa: "تماس بگیرید", en: "Call for Price", ar: "اتصل للسعر" },
  "عدم تولید": { fa: "عدم تولید", en: "Out of Production", ar: "توقف الإنتاج" },
  "تعطیلی کارخانه": {
    fa: "تعطیلی کارخانه",
    en: "Factory Shutdown",
    ar: "إغلاق المصنع",
  },
  "در بازار": { fa: "در بازار", en: "In Market", ar: "في السوق" },
  افزایش: { fa: "افزایش", en: "Increase", ar: "ارتفاع" },
  کاهش: { fa: "کاهش", en: "Decrease", ar: "انخفاض" },
};

function translateFluctuation(value, lang) {
  if (!value) return null;
  const trimmed = value.trim();
  if (FLUCTUATION_TRANSLATIONS[trimmed])
    return FLUCTUATION_TRANSLATIONS[trimmed][lang] || trimmed;
  for (const [key, translations] of Object.entries(FLUCTUATION_TRANSLATIONS)) {
    if (trimmed.includes(key))
      return trimmed.replace(key, translations[lang] || key);
  }
  return trimmed;
}

function translateDate(value, lang) {
  if (!value) return null;
  const trimmed = value.trim();
  if (trimmed === "امروز") {
    return lang === "en" ? "Today" : lang === "ar" ? "اليوم" : "امروز";
  }
  return trimmed;
}

// پاکسازی عنوان از نام فایل‌های جیسون اضافی
function cleanCategoryTitle(title) {
  if (!title) return "";
  let clean = title.replace(/_2026.*$/, "").replace(/_/g, " ");
  if (clean.startsWith("size ")) clean = clean.replace("size ", "");
  return clean;
}

/* ═══════════════════════════════════════════════════════
   تولید داینامیک ستون‌ها بر اساس کلیدهای موجود در کل دیتا
   ═══════════════════════════════════════════════════════ */
function getDynamicColumnDefinitions(allRows, txt, language) {
  // پیدا کردن تمام کلیدهای extra_info در تمام ردیف‌ها
  const extraKeysSet = new Set();
  allRows.forEach((row) => {
    if (row.extra_info) {
      Object.keys(row.extra_info).forEach((key) => {
        // فیلدهایی که نباید به عنوان ستون داینامیک اضافه شوند (چون دستی هندل می‌شوند)
        const ignoredKeys = [
          "نوع میلگرد",
          "نوع کلاف",
          "نوع خاموت",
          "نوسان",
          "به روز رسانی",
          "ردیف",
        ];
        if (!ignoredKeys.includes(key)) {
          extraKeysSet.add(key);
        }
      });
    }
  });

  const columns = [
    {
      key: "productName",
      label: txt("نوع محصول", "Product Type", "نوع المنتج"),
      getValue: (row) => {
        const faValue =
          row.extra_info?.["نوع میلگرد"] ||
          row.extra_info?.["نوع کلاف"] ||
          row.extra_info?.["نوع خاموت"] ||
          row.name;
        return translateProductName(faValue, language);
      },
      getRawValue: (row) =>
        row.extra_info?.["نوع میلگرد"] ||
        row.extra_info?.["نوع کلاف"] ||
        row.extra_info?.["نوع خاموت"] ||
        row.name,
      alwaysShow: true,
    },
  ];

  // اضافه کردن فیلدهای استاندارد اگر در مدل اصلی هستند
  if (allRows.some((r) => r.size))
    columns.push({
      key: "size",
      label: txt("سایز", "Size", "المقاس"),
      getValue: (r) => r.size,
    });
  if (allRows.some((r) => r.weight))
    columns.push({
      key: "weight",
      label: txt("وزن (kg)", "Weight (kg)", "الوزن (كغ)"),
      getValue: (r) => r.weight,
    });

  // اضافه کردن تمام کلیدهای داینامیک (مثل ضخامت، ابعاد، طول و ...)
  Array.from(extraKeysSet).forEach((key) => {
    columns.push({
      key: `dyn_${key}`,
      label: translateFieldValue(key, language) || key,
      getValue: (row) => translateFieldValue(row.extra_info?.[key], language),
    });
  });

  // ستون‌های پایانی ثابت
  columns.push(
    {
      key: "price",
      label: txt("قیمت (تومان)", "Price (Toman)", "السعر (تومان)"),
      getValue: (row) => row.priceStr,
      alwaysShow: true,
    },
    {
      key: "fluctuation",
      label: txt("نوسان", "Fluctuation", "التقلّب"),
      getValue: (row) => row.extra_info?.["نوسان"],
      alwaysShow: true,
    },
    {
      key: "update",
      label: txt("به‌روزرسانی", "Last Update", "آخر تحديث"),
      getValue: (row) =>
        translateDate(row.extra_info?.["به روز رسانی"], language),
    },
    {
      key: "chart",
      label: txt("نمودار", "Chart", "الرسم البياني"),
      getValue: () => "chart",
      alwaysShow: true,
    },
  );

  return columns;
}

function getVisibleColumns(allRows, columnDefs) {
  if (!allRows || allRows.length === 0)
    return columnDefs.filter((c) => c.alwaysShow);
  return columnDefs.filter((col) => {
    if (col.alwaysShow) return true;
    return allRows.some((row) => {
      const val = col.getValue(row);
      if (val === undefined || val === null) return false;
      const str = String(val).trim();
      return (
        str !== "" &&
        str !== "-" &&
        str !== "—" &&
        str !== "0" &&
        str !== "نامشخص"
      );
    });
  });
}

function FluctuationBadge({ value, language }) {
  if (!value) return <span className="text-slate-300">—</span>;
  const normalized = value.trim();
  const translated = translateFluctuation(normalized, language);

  if (normalized === "ثابت" || normalized === "در بازار")
    return (
      <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-500 text-xs font-medium px-2.5 py-1 rounded-full">
        <span className="text-slate-400">{Icons.minus}</span>
        {translated}
      </span>
    );
  if (normalized === "تماس بگیرید")
    return (
      <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-600 text-xs font-medium px-2.5 py-1 rounded-full">
        {translated}
      </span>
    );
  if (normalized === "عدم تولید" || normalized === "تعطیلی کارخانه")
    return (
      <span className="inline-flex items-center gap-1 bg-red-50 text-red-500 text-xs font-medium px-2.5 py-1 rounded-full">
        {translated}
      </span>
    );
  if (normalized.includes("افزایش") || normalized.startsWith("+"))
    return (
      <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-600 text-xs font-bold px-2.5 py-1 rounded-full">
        <span className="text-emerald-500">{Icons.arrowUp}</span>
        {translated}
      </span>
    );
  if (normalized.includes("کاهش") || normalized.startsWith("-"))
    return (
      <span className="inline-flex items-center gap-1 bg-red-50 text-red-600 text-xs font-bold px-2.5 py-1 rounded-full">
        <span className="text-red-500">{Icons.arrowDown}</span>
        {translated}
      </span>
    );

  return (
    <span className="inline-flex items-center bg-slate-50 text-slate-500 text-xs px-2.5 py-1 rounded-full">
      {translated}
    </span>
  );
}

function PriceCell({ row, vatActive, txt, language }) {
  const price = row.price;
  const priceStr = row.priceStr;
  const numLocale =
    language === "ar" ? "ar-SA" : language === "en" ? "en-US" : "fa-IR";

  if (!price || price === 0) {
    const translatedStr =
      translateFluctuation(priceStr, language) ||
      txt("تماس بگیرید", "Call for Price", "اتصل للسعر");
    return (
      <span className="text-amber-600 text-xs font-medium bg-amber-50 px-2 py-1 rounded-md">
        {translatedStr}
      </span>
    );
  }

  const finalPrice = vatActive ? Math.round(price * 1.1) : price;
  return (
    <div className="flex flex-col items-start gap-0.5">
      <span
        className="font-extrabold text-slate-800 tabular-nums text-sm tracking-tight"
        dir="ltr"
      >
        {finalPrice.toLocaleString(numLocale)}
      </span>
      {vatActive && (
        <span className="text-[10px] text-blue-500 font-medium">
          {txt("شامل ارزش افزوده", "VAT Included", "شامل ضريبة القيمة المضافة")}
        </span>
      )}
    </div>
  );
}

function TableCell({ col, row, vatActive, isAdmin, onEdit, txt, language }) {
  if (col.key === "price")
    return (
      <td className="px-3 py-3 whitespace-nowrap">
        <div className="flex items-center gap-2">
          <PriceCell
            row={row}
            vatActive={vatActive}
            txt={txt}
            language={language}
          />
          {isAdmin && (
            <button
              onClick={() => onEdit(row)}
              className="text-slate-400 hover:text-blue-600 transition p-1 rounded hover:bg-blue-50"
            >
              {Icons.edit}
            </button>
          )}
        </div>
      </td>
    );
  if (col.key === "fluctuation")
    return (
      <td className="px-3 py-3 whitespace-nowrap">
        <FluctuationBadge value={col.getValue(row)} language={language} />
      </td>
    );
  if (col.key === "chart")
    return (
      <td className="px-3 py-3 text-center">
        <button className="text-blue-400 hover:text-blue-600 transition p-1 rounded-md hover:bg-blue-50">
          {Icons.chart}
        </button>
      </td>
    );

  const val = col.getValue(row);
  return (
    <td className="px-3 py-3 whitespace-nowrap text-sm text-slate-600">
      {val && String(val).trim() !== "" ? (
        val
      ) : (
        <span className="text-slate-300">—</span>
      )}
    </td>
  );
}

function PriceTable({ table, visibleColumns, isAdmin, onEdit, txt, language }) {
  const [vatActive, setVatActive] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const rows = table.rows || [];
  if (rows.length === 0) return null;
  const numLocale =
    language === "ar" ? "ar-SA" : language === "en" ? "en-US" : "fa-IR";
  const translatedTableName = translateTableName(table.tableName, language);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200/80 overflow-hidden mb-5 transition-all">
      <div
        className="bg-gradient-to-l from-[#1e293b] to-[#0f172a] text-white px-5 py-3.5 flex items-center justify-between cursor-pointer select-none"
        onClick={() => setExpanded((p) => !p)}
      >
        <div className="flex items-center gap-3">
          <svg
            className={`w-4 h-4 transition-transform duration-200 ${expanded ? "rotate-0" : "-rotate-90"}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 9l-7 7-7-7"
            />
          </svg>
          <div>
            <h3 className="font-bold text-sm leading-relaxed">
              {translatedTableName}
            </h3>
            <span className="text-slate-400 text-xs">
              {rows.length.toLocaleString(numLocale)}{" "}
              {txt("محصول", "products", "منتج")}
            </span>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setVatActive((p) => !p);
          }}
          className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition-all ${vatActive ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30" : "bg-white/10 text-slate-300 hover:bg-white/20"}`}
        >
          {Icons.vat}{" "}
          {vatActive
            ? txt("با ارزش افزوده", "VAT Included", "شامل الضريبة")
            : txt("ارزش افزوده", "Add VAT", "إضافة الضريبة")}
        </button>
      </div>
      {expanded && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b-2 border-slate-200">
                <th className="px-3 py-3 text-center text-xs font-bold text-slate-500 w-12">
                  #
                </th>
                {visibleColumns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-3 py-3 text-xs font-bold text-slate-500 whitespace-nowrap ${language === "en" ? "text-left" : "text-right"}`}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIdx) => (
                <tr
                  key={row._id || rowIdx}
                  className={`border-b border-slate-100 transition-colors ${rowIdx % 2 === 0 ? "bg-white" : "bg-slate-50/50"} hover:bg-blue-50/60`}
                >
                  <td className="px-3 py-3 text-center text-xs text-slate-400 font-medium">
                    {row.extra_info?.["ردیف"] || rowIdx + 1}
                  </td>
                  {visibleColumns.map((col) => (
                    <TableCell
                      key={col.key}
                      col={col}
                      row={row}
                      vatActive={vatActive}
                      isAdmin={isAdmin}
                      onEdit={onEdit}
                      txt={txt}
                      language={language}
                    />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   مودال ویرایش قیمت ادمین (کامل)
   ═══════════════════════════════════════════════════════ */
function EditPriceModal({ item, onClose, onSave, txt, language }) {
  const [newPrice, setNewPrice] = useState(item?.price || 0);
  const [loading, setLoading] = useState(false);
  const [saveResult, setSaveResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSaveResult(null);
    const result = await onSave(item._id, Number(newPrice));
    setLoading(false);
    if (result?.success) {
      setSaveResult({
        type: "success",
        message: result.message || txt("ذخیره شد!", "Saved!", "تم الحفظ!"),
      });
      setTimeout(() => onClose(), 1500);
    } else {
      setSaveResult({ type: "error", message: result?.error });
    }
  };

  if (!item) return null;
  const productDisplayName = translateProductName(
    item.extra_info?.["نوع میلگرد"] || item.name,
    language,
  );

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm animate-in zoom-in-95 duration-200">
        <div className="bg-gradient-to-l from-slate-800 to-slate-900 text-white rounded-t-xl px-5 py-4">
          <h3 className="text-base font-bold flex items-center gap-2">
            {Icons.edit}
            {txt("ویرایش قیمت", "Edit Price", "تعديل السعر")}
          </h3>
          <p className="text-slate-300 text-xs mt-1 truncate">
            {productDisplayName}
          </p>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {txt(
                "مبلغ جدید (تومان)",
                "New Price (Toman)",
                "المبلغ الجديد (تومان)",
              )}
            </label>
            <input
              type="number"
              min="0"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              dir="ltr"
              autoFocus
            />
          </div>
          {saveResult && (
            <div
              className={`text-xs p-2 rounded ${saveResult.type === "success" ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}
            >
              {saveResult.message}
            </div>
          )}
          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg py-2.5 text-sm transition shadow-sm disabled:opacity-50"
            >
              {loading
                ? txt("در حال ذخیره...", "Saving...", "جارٍ الحفظ...")
                : txt("ذخیره تغییرات", "Save Changes", "حفظ التغييرات")}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium rounded-lg py-2.5 text-sm transition"
            >
              {txt("انصراف", "Cancel", "إلغاء")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   کامپوننت اصلی صفحه
   ═══════════════════════════════════════════════════════ */
export default function PricePage() {
  const { slug } = useParams();
  const { user } = useContext(AuthContext);
  const { language, dir } = useLanguage();
  const txt = useCallback(
    (fa, en, ar) => (language === "en" ? en : language === "ar" ? ar : fa),
    [language],
  );
  const isRTL = dir === "rtl";

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const numLocale =
    language === "ar" ? "ar-SA" : language === "en" ? "en-US" : "fa-IR";

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await client.get(`/products/slug/${slug}`);
        if (res.data?.success) setData(res.data);
        else
          setError(
            res.data?.message ||
              txt(
                "خطا در دریافت اطلاعات",
                "Error loading data",
                "خطأ في تحميل البيانات",
              ),
          );
      } catch (err) {
        setError(
          txt(
            "خطا در برقراری ارتباط با سرور.",
            "Error connecting to the server.",
            "خطأ في الاتصال بالخادم.",
          ),
        );
      } finally {
        setLoading(false);
      }
    };
    if (slug) fetchData();
  }, [slug, txt]);

  const allRows = useMemo(
    () => data?.tables?.flatMap((t) => t.rows || []) || [],
    [data],
  );

  // تولید ستون‌های داینامیک بر اساس دیتا
  const columnDefs = useMemo(
    () => getDynamicColumnDefinitions(allRows, txt, language),
    [allRows, txt, language],
  );
  const visibleColumns = useMemo(
    () => getVisibleColumns(allRows, columnDefs),
    [allRows, columnDefs],
  );

  const filteredTables = useMemo(() => {
    if (!data?.tables) return [];
    if (!searchQuery.trim()) return data.tables;
    const q = searchQuery.trim().toLowerCase();
    return data.tables
      .map((table) => ({
        ...table,
        rows: table.rows.filter((row) => {
          const name = (row.name || "").toLowerCase();
          return (
            name.includes(q) ||
            (table.tableName || "").toLowerCase().includes(q)
          );
        }),
      }))
      .filter((t) => t.rows.length > 0);
  }, [data, searchQuery]);

  // ✅ تابع آپدیت قیمت برای ادمین (کامل شد)
  const handleSavePrice = async (productId, newPrice) => {
    try {
      const res = await overrideProductPrice(productId, newPrice);
      if (res.success) {
        // آپدیت استیت کلاینت
        setData((prevData) => {
          const newData = { ...prevData };
          newData.tables = newData.tables.map((table) => ({
            ...table,
            rows: table.rows.map((row) =>
              row._id === productId
                ? { ...row, price: newPrice, priceStr: newPrice.toString() }
                : row,
            ),
          }));
          return newData;
        });
        return { success: true, message: res.message };
      } else {
        return { success: false, error: res.message };
      }
    } catch (err) {
      return { success: false, error: err.response?.data?.message || "Error" };
    }
  };

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  if (error)
    return <div className="text-center py-20 text-red-500">{error}</div>;
  if (!data?.tables) return null;

  // پاکسازی عنوان برای جلوگیری از نمایش اسم فایل جیسون
  const displayTitle = translateTableName(
    cleanCategoryTitle(data.categoryTitle || slug),
    language,
  );

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-50"
      dir={dir}
    >
      <div className="bg-gradient-to-l from-[#0f172a] via-[#1e293b] to-[#334155] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <nav className="text-slate-400 text-xs mb-2 flex items-center gap-1.5">
            <a href="/" className="hover:text-white transition">
              {txt("خانه", "Home", "الرئيسية")}
            </a>
            <span>/</span>
            <a href="/prices" className="hover:text-white transition">
              {txt("قیمت‌ها", "Prices", "الأسعار")}
            </a>
            <span>/</span>
            <span className="text-slate-300">{displayTitle}</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-xl sm:text-2xl font-extrabold leading-relaxed">
              📊 {displayTitle}
            </h1>

            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                {Icons.search}
              </span>
              <input
                type="text"
                placeholder={txt(
                  "جستجو در این دسته‌بندی...",
                  "Search in this category...",
                  "البحث في هذه الفئة...",
                )}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-64 bg-white/10 border border-white/20 text-white placeholder-slate-400 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                dir={isRTL ? "rtl" : "ltr"}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {filteredTables.length > 0 ? (
          filteredTables.map((table, idx) => (
            <PriceTable
              key={table.tableName + idx}
              table={table}
              visibleColumns={visibleColumns}
              isAdmin={user?.role === "admin"}
              onEdit={setEditItem}
              txt={txt}
              language={language}
            />
          ))
        ) : (
          <div className="text-center py-10 text-slate-500 bg-white rounded-xl shadow-sm border border-slate-200">
            {txt(
              "موردی یافت نشد.",
              "No results found.",
              "لم يتم العثور على نتائج.",
            )}
          </div>
        )}
      </div>

      {editItem && (
        <EditPriceModal
          item={editItem}
          onClose={() => setEditItem(null)}
          onSave={handleSavePrice}
          txt={txt}
          language={language}
        />
      )}
    </div>
  );
}
