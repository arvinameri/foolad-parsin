// مسیر فایل: client/src/pages/admin/AdminProducts.jsx
import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import client from "../../api/axios";
import { overrideProductPrice } from "../../api/products";

// ─────────────────────────────────────────────────────────────────────────────
// ToggleSwitch — Reusable
// ─────────────────────────────────────────────────────────────────────────────
const ToggleSwitch = ({ checked, onChange, disabled = false, size = "md" }) => {
  const sizes = {
    sm: { wrapper: "w-9 h-5", knob: "w-3.5 h-3.5", translate: "translate-x-4" },
    md: { wrapper: "w-11 h-6", knob: "w-4 h-4", translate: "translate-x-5" },
  };
  const s = sizes[size];
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${s.wrapper} ${
        checked ? "bg-orange-500" : "bg-gray-200"
      } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
    >
      <span
        className={`inline-block rounded-full bg-white shadow-sm transition-transform ${s.knob} ${
          checked ? s.translate : "translate-x-1"
        }`}
      />
    </button>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Modal — Reusable Wrapper
// ─────────────────────────────────────────────────────────────────────────────
const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = "max-w-4xl",
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div
        className={`bg-white rounded-xl shadow-2xl ${maxWidth} w-full my-8 max-h-[90vh] overflow-y-auto`}
      >
        <div className="sticky top-0 flex items-center justify-between p-5 border-b border-gray-200 bg-white z-10">
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// AdminPriceOverride — inline در Modal
// ─────────────────────────────────────────────────────────────────────────────
const AdminPriceOverride = ({ product, onUpdate }) => {
  const [isOverride, setIsOverride] = useState(
    product?.is_manual_override || false,
  );
  const [manualPrice, setManualPrice] = useState(
    product?.manual_price ? String(product.manual_price) : "",
  );
  const [note, setNote] = useState(product?.manual_note || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    setError("");
    if (isOverride && (!manualPrice || isNaN(Number(manualPrice)))) {
      setError("لطفاً قیمت دستی را وارد کنید");
      return;
    }
    setSaving(true);
    try {
      const result = await overrideProductPrice(product._id, {
        is_manual_override: isOverride,
        manual_price: isOverride ? Number(manualPrice) : null,
        manual_note: note,
      });
      onUpdate?.(result.data);
      setSaved(true);
      toast.success(
        isOverride ? "قیمت دستی فعال شد" : "قیمت به حالت اتوماتیک برگشت",
      );
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      const msg = err.response?.data?.message || "خطا در ذخیره";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const effectivePrice = isOverride
    ? Number(manualPrice) || 0
    : product?.scraped_price || 0;

  return (
    <div className="space-y-4" dir="rtl">
      {/* قیمت ربات */}
      <div className="bg-gray-50 rounded-xl p-4 flex items-center justify-between border border-gray-100">
        <span className="text-sm text-gray-500">قیمت اسکرپ‌شده (ربات):</span>
        <span className="font-bold text-gray-900">
          {product?.is_contact_price
            ? "تماس بگیرید"
            : product?.scraped_price
              ? `${product.scraped_price.toLocaleString("fa-IR")} تومان`
              : "—"}
        </span>
      </div>

      {!product?.is_contact_price && (
        <>
          {/* toggle */}
          <label className="flex items-center gap-3 cursor-pointer select-none p-3 rounded-xl bg-orange-50 border border-orange-100">
            <ToggleSwitch
              checked={isOverride}
              onChange={() => setIsOverride(!isOverride)}
            />
            <div>
              <p className="text-sm font-semibold text-gray-800">
                {isOverride ? "قیمت دستی فعال است" : "فعال‌سازی قیمت دستی"}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {isOverride
                  ? "قیمت کاربران از فیلد زیر خوانده می‌شود"
                  : "غیرفعال — قیمت از ربات"}
              </p>
            </div>
            <span
              className={`mr-auto text-xs px-2.5 py-1 rounded-full font-semibold ${
                isOverride
                  ? "bg-orange-100 text-orange-700"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {isOverride ? "دستی" : "اتوماتیک"}
            </span>
          </label>

          {/* فرم قیمت دستی */}
          {isOverride && (
            <div className="space-y-3 bg-orange-50 rounded-xl p-4 border border-orange-100">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1.5">
                  قیمت دستی (تومان) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={manualPrice}
                  onChange={(e) => setManualPrice(e.target.value)}
                  placeholder="مثال: 57273"
                  className="w-full border border-orange-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1.5">
                  دلیل تغییر (اختیاری)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="مثال: قیمت برای نمایشگاه به‌روز شد"
                  className="w-full border border-orange-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>
            </div>
          )}

          {/* قیمت نهایی نمایشی */}
          <div
            className={`rounded-xl p-4 flex items-center justify-between border ${
              isOverride
                ? "bg-orange-50 border-orange-200"
                : "bg-blue-50 border-blue-100"
            }`}
          >
            <span className="text-sm text-gray-600">قیمت نمایشی به کاربر:</span>
            <span
              className={`font-extrabold text-lg tabular-nums ${
                isOverride ? "text-orange-700" : "text-blue-700"
              }`}
            >
              {effectivePrice
                ? `${effectivePrice.toLocaleString("fa-IR")} تومان`
                : "—"}
            </span>
          </div>
        </>
      )}

      {/* خطا */}
      {error && (
        <p className="text-red-500 text-xs bg-red-50 rounded-xl px-3 py-2 border border-red-100">
          {error}
        </p>
      )}

      {/* دکمه ذخیره */}
      {!product?.is_contact_price && (
        <button
          onClick={handleSave}
          disabled={saving}
          className={`w-full py-3 rounded-xl text-sm font-bold transition ${
            saved
              ? "bg-green-500 text-white"
              : "bg-gray-900 hover:bg-gray-700 text-white disabled:opacity-50"
          }`}
        >
          {saving ? "در حال ذخیره..." : saved ? "✓ ذخیره شد" : "ذخیره تغییرات"}
        </button>
      )}

      {product?.manual_updated_at && (
        <p className="text-[10px] text-gray-400 text-center">
          آخرین تغییر دستی:{" "}
          {new Date(product.manual_updated_at).toLocaleString("fa-IR")}
        </p>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// emptyProduct
// ─────────────────────────────────────────────────────────────────────────────
const emptyProduct = {
  name: "",
  name_fa: "",
  name_ar: "",
  slug: "",
  description: "",
  description_fa: "",
  description_ar: "",
  category: "",
  grade: "",
  factory: "",
  size: "",
  dimensions: "",
  state: "",
  loading_place: "",
  unit: "کیلوگرم",
  certifications: [],
  specifications: {},
  main_image: null,
  images: [],
  scraped_price: 0,
  manual_price: 0,
  is_manual_override: false,
  stock_level: 0,
  minimum_order_quantity: 1,
  lead_time_days: 14,
  status: "draft",
  featured: false,
  seo_title: "",
  seo_description: "",
};

// ─────────────────────────────────────────────────────────────────────────────
// AdminProducts — Main
// ─────────────────────────────────────────────────────────────────────────────
export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState(emptyProduct);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");
  const [selectedCheckboxes, setSelectedCheckboxes] = useState(new Set());
  const [imagePreview, setImagePreview] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  // Modal مدیریت قیمت
  const [priceModal, setPriceModal] = useState(null); // { product }
  // Modal تأیید حذف
  const [deleteConfirm, setDeleteConfirm] = useState(null); // productId

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      const response = await client.get("/products", {
        params: { limit: 200 },
      });
      setProducts(response.data?.data || response.data || []);
    } catch (error) {
      console.error("Failed to fetch products", error);
      toast.error("خطا در بارگذاری محصولات");
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await client.get("/categories");
      setCategories(response.data?.data || response.data || []);
    } catch (error) {
      toast.error("خطا در بارگذاری دسته‌بندی‌ها");
      setCategories([]);
    }
  };

  // ── Quick Toggle override ──────────────────────────────────────────────────
  const handleTogglePriceOverride = async (product) => {
    const newValue = !product.is_manual_override;
    setTogglingId(product._id);
    // Optimistic update
    setProducts((prev) =>
      prev.map((p) =>
        p._id === product._id ? { ...p, is_manual_override: newValue } : p,
      ),
    );
    try {
      await client.patch(`/products/${product._id}/toggle-price`, {
        is_manual_override: newValue,
      });
      toast.success(
        newValue ? "قیمت دستی فعال شد" : "قیمت به حالت اتوماتیک برگشت",
      );
    } catch (error) {
      // rollback
      setProducts((prev) =>
        prev.map((p) =>
          p._id === product._id ? { ...p, is_manual_override: !newValue } : p,
        ),
      );
      toast.error("خطا در تغییر وضعیت قیمت");
    } finally {
      setTogglingId(null);
    }
  };

  // ── Open/Close Dialog ─────────────────────────────────────────────────────
  const handleOpenDialog = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        ...emptyProduct,
        ...product,
        category: product.category?._id || product.category || "",
        scraped_price: product.scraped_price ?? 0,
        manual_price: product.manual_price ?? 0,
        is_manual_override: product.is_manual_override ?? false,
      });
      if (product.main_image) {
        const imgUrl = product.main_image.startsWith("http")
          ? product.main_image
          : `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/${product.main_image}`;
        setImagePreview(imgUrl);
      } else {
        setImagePreview(null);
      }
    } else {
      setEditingProduct(null);
      setFormData(emptyProduct);
      setImagePreview(null);
    }
    setActiveTab("basic");
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingProduct(null);
    setFormData(emptyProduct);
    setImagePreview(null);
    setActiveTab("basic");
  };

  const handleChange = (field, value) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({ ...prev, main_image: file }));
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!formData.name?.trim()) {
      toast.error("نام محصول الزامی است");
      return;
    }
    if (!formData.description?.trim()) {
      toast.error("توضیحات الزامی است");
      return;
    }
    if (!formData.category) {
      toast.error("دسته‌بندی را انتخاب کنید");
      return;
    }

    setIsSubmitting(true);
    try {
      const data = new FormData();

      Object.keys(formData).forEach((key) => {
        if (
          ["main_image", "certifications", "specifications", "images"].includes(
            key,
          )
        )
          return;
        if (["is_manual_override", "featured"].includes(key)) {
          data.append(key, String(formData[key]));
          return;
        }
        if (
          [
            "scraped_price",
            "manual_price",
            "stock_level",
            "minimum_order_quantity",
            "lead_time_days",
          ].includes(key)
        ) {
          if (formData[key] != null) data.append(key, Number(formData[key]));
          return;
        }
        if (formData[key] != null && formData[key] !== "") {
          data.append(key, formData[key]);
        }
      });

      if (
        Array.isArray(formData.certifications) &&
        formData.certifications.length > 0
      ) {
        formData.certifications.forEach((cert) => {
          if (cert?.trim()) data.append("certifications", cert);
        });
      }
      if (
        formData.specifications &&
        Object.keys(formData.specifications).length > 0
      ) {
        data.append("specifications", JSON.stringify(formData.specifications));
      }
      if (formData.main_image instanceof File) {
        data.append("main_image", formData.main_image);
      }

      if (editingProduct) {
        await client.put(`/products/${editingProduct._id}`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("محصول با موفقیت ویرایش شد");
      } else {
        await client.post("/products", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("محصول با موفقیت ایجاد شد");
      }
      handleCloseDialog();
      await fetchProducts();
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || "خطا در ذخیره‌سازی",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = async (productId) => {
    try {
      await client.delete(`/products/${productId}`);
      toast.success("محصول حذف شد");
      setDeleteConfirm(null);
      await fetchProducts();
    } catch (error) {
      toast.error("خطا در حذف محصول");
    }
  };

  // ── Helpers ────────────────────────────────────────────────────────────────
  const getCategoryName = (categoryId) => {
    if (!categoryId) return "—";
    if (typeof categoryId === "object")
      return categoryId.name_fa || categoryId.name;
    return categories.find((c) => c._id === categoryId)?.name || categoryId;
  };

  const getEffectivePrice = (product) => {
    if (product.is_contact_price) return { price: null, type: "contact" };
    const price = product.is_manual_override
      ? product.manual_price
      : product.scraped_price;
    return { price, type: product.is_manual_override ? "manual" : "auto" };
  };

  const filteredProducts = products.filter((p) => {
    const matchSearch =
      !searchQuery ||
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.factory?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.size?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === "all" || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleSelectAll = () => {
    if (selectedCheckboxes.size === filteredProducts.length) {
      setSelectedCheckboxes(new Set());
    } else {
      setSelectedCheckboxes(new Set(filteredProducts.map((p) => p._id)));
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 p-6 min-h-screen bg-gray-50" dir="rtl">
      {/* ── هدر ─────────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">مدیریت محصولات</h1>
          <p className="text-sm text-gray-500 mt-1">
            {filteredProducts.length} محصول
          </p>
        </div>
        <button
          onClick={() => handleOpenDialog()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-sm"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          افزودن محصول
        </button>
      </div>

      {/* ── کارت اصلی ────────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200">
        {/* فیلترها */}
        <div className="p-5 border-b border-gray-100">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <svg
                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="جستجوی محصول، کارخانه، سایز..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-10 pl-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 text-sm w-full md:w-44"
            >
              <option value="all">همه وضعیت‌ها</option>
              <option value="published">منتشر شده</option>
              <option value="draft">پیش‌نویس</option>
              <option value="archived">آرشیو</option>
            </select>
          </div>
        </div>

        {/* جدول */}
        <div className="rounded-b-xl border-t border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-right">
                  <th className="w-12 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={
                        selectedCheckboxes.size === filteredProducts.length &&
                        filteredProducts.length > 0
                      }
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded border-gray-300 cursor-pointer"
                    />
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                    محصول
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                    دسته‌بندی
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700">
                    کارخانه / سایز
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-center">
                    قیمت موثر
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-center">
                    حالت قیمت
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-center">
                    وضعیت
                  </th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-center">
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 7 }).map((_, i) => (
                    <tr
                      key={i}
                      className="border-b border-gray-100 animate-pulse"
                    >
                      {Array.from({ length: 8 }).map((__, j) => (
                        <td key={j} className="px-4 py-4">
                          <div className="h-4 bg-gray-100 rounded w-full" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="text-center py-16 text-gray-400 text-sm"
                    >
                      محصولی یافت نشد
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const { price, type } = getEffectivePrice(product);
                    return (
                      <tr
                        key={product._id}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                      >
                        {/* Checkbox */}
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedCheckboxes.has(product._id)}
                            onChange={() => {
                              const s = new Set(selectedCheckboxes);
                              s.has(product._id)
                                ? s.delete(product._id)
                                : s.add(product._id);
                              setSelectedCheckboxes(s);
                            }}
                            className="w-4 h-4 rounded border-gray-300 cursor-pointer"
                          />
                        </td>

                        {/* محصول */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                              {product.main_image ? (
                                <img
                                  src={
                                    product.main_image.startsWith("http")
                                      ? product.main_image
                                      : `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/${product.main_image}`
                                  }
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.src = "https://placehold.co/50";
                                    e.target.onerror = null;
                                  }}
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <svg
                                    className="w-5 h-5 text-gray-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M20 7l-8-4-8 4m0 0l8 4m-8-4v10l8 4m0-10l8-4m0 0v10l-8 4"
                                    />
                                  </svg>
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 text-sm">
                                {product.name}
                              </p>
                              {product.featured && (
                                <span className="inline-block px-1.5 py-0.5 text-xs font-semibold text-blue-700 bg-blue-100 rounded mt-0.5">
                                  ویژه
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* دسته‌بندی */}
                        <td className="px-4 py-3 text-gray-600 text-sm">
                          {getCategoryName(product.category)}
                        </td>

                        {/* کارخانه / سایز */}
                        <td className="px-4 py-3">
                          <p className="font-medium text-gray-800 text-sm">
                            {product.factory || "—"}
                          </p>
                          {product.size && (
                            <p className="text-gray-400 text-xs mt-0.5">
                              {product.size}
                            </p>
                          )}
                        </td>

                        {/* قیمت موثر */}
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <span className="font-bold text-gray-900 tabular-nums">
                              {product.is_contact_price
                                ? "تماس بگیرید"
                                : price
                                  ? price.toLocaleString("fa-IR")
                                  : "—"}
                            </span>
                            {price > 0 && (
                              <span
                                className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                                  type === "manual"
                                    ? "bg-orange-100 text-orange-700"
                                    : "bg-teal-100 text-teal-700"
                                }`}
                              >
                                {type === "manual" ? "دستی" : "ربات"}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Toggle حالت قیمت */}
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <ToggleSwitch
                              checked={product.is_manual_override}
                              onChange={() =>
                                handleTogglePriceOverride(product)
                              }
                              disabled={
                                togglingId === product._id ||
                                product.is_contact_price
                              }
                              size="sm"
                            />
                            <span className="text-xs text-gray-400">
                              {product.is_contact_price
                                ? "تماس"
                                : product.is_manual_override
                                  ? "دستی"
                                  : "ربات"}
                            </span>
                          </div>
                        </td>

                        {/* وضعیت */}
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-full ${
                              product.status === "published"
                                ? "bg-green-100 text-green-700"
                                : product.status === "draft"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {product.status === "published"
                              ? "منتشر"
                              : product.status === "draft"
                                ? "پیش‌نویس"
                                : "آرشیو"}
                          </span>
                        </td>

                        {/* عملیات */}
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                            {/* دکمه مدیریت قیمت */}
                            <button
                              onClick={() => setPriceModal({ product })}
                              title="مدیریت قیمت"
                              className="p-1.5 rounded-lg text-orange-500 hover:bg-orange-50 transition"
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                            </button>

                            {/* دکمه ویرایش */}
                            <button
                              onClick={() => handleOpenDialog(product)}
                              title="ویرایش"
                              className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50 transition"
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                />
                              </svg>
                            </button>

                            {/* دکمه حذف */}
                            <button
                              onClick={() => setDeleteConfirm(product._id)}
                              title="حذف"
                              className="p-1.5 rounded-lg text-red-400 hover:bg-red-50 transition"
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Modal: مدیریت قیمت ───────────────────────────────────────────────── */}
      <Modal
        isOpen={!!priceModal}
        onClose={() => setPriceModal(null)}
        title={`مدیریت قیمت — ${priceModal?.product?.name || ""}`}
        maxWidth="max-w-md"
      >
        {priceModal && (
          <AdminPriceOverride
            product={priceModal.product}
            onUpdate={(updated) => {
              setProducts((prev) =>
                prev.map((p) => (p._id === updated._id ? updated : p)),
              );
              setPriceModal((prev) => ({ ...prev, product: updated }));
            }}
          />
        )}
      </Modal>

      {/* ── Modal: تأیید حذف ─────────────────────────────────────────────────── */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="تأیید حذف محصول"
        maxWidth="max-w-sm"
      >
        <div className="text-center space-y-5" dir="rtl">
          <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto">
            <svg
              className="w-7 h-7 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
              />
            </svg>
          </div>
          <p className="text-gray-700 text-sm">
            آیا از حذف این محصول مطمئن هستید؟ این عمل قابل بازگشت نیست.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setDeleteConfirm(null)}
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition"
            >
              انصراف
            </button>
            <button
              onClick={() => handleDelete(deleteConfirm)}
              className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition"
            >
              بله، حذف شود
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Modal: فرم ایجاد/ویرایش محصول ────────────────────────────────────── */}
      <Modal
        isOpen={isDialogOpen}
        onClose={handleCloseDialog}
        title={editingProduct ? "ویرایش محصول" : "افزودن محصول جدید"}
      >
        {/* Tab Navigation */}
        <div
          className="flex gap-0 border-b border-gray-200 mb-6 overflow-x-auto -mx-6 px-6"
          dir="rtl"
        >
          {[
            { id: "basic", label: "اطلاعات پایه" },
            { id: "details", label: "توضیحات" },
            { id: "pricing", label: "قیمت‌گذاری" },
            { id: "seo", label: "SEO" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? "text-blue-600 border-blue-600"
                  : "text-gray-500 border-transparent hover:text-gray-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div dir="rtl">
          {/* ── Tab: اطلاعات پایه ───────────────────────────────────────────── */}
          {activeTab === "basic" && (
            <div className="space-y-4">
              {/* نام محصول */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نام محصول (فارسی) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name_fa}
                  onChange={(e) => handleChange("name_fa", e.target.value)}
                  placeholder="مثال: میلگرد ساده ۱۴"
                  dir="rtl"
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نام محصول (English) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="Plain Rebar 14"
                  dir="ltr"
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>

              {/* دسته‌بندی */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  دسته‌بندی <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => handleChange("category", e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                >
                  <option value="">انتخاب دسته‌بندی</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name_fa || cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* فیلدهای تخصصی آهن‌آلات */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    کارخانه
                  </label>
                  <input
                    type="text"
                    value={formData.factory}
                    onChange={(e) => handleChange("factory", e.target.value)}
                    placeholder="فولاد مبارکه"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    سایز
                  </label>
                  <input
                    type="text"
                    value={formData.size}
                    onChange={(e) => handleChange("size", e.target.value)}
                    placeholder="۱۴"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    واحد
                  </label>
                  <select
                    value={formData.unit}
                    onChange={(e) => handleChange("unit", e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                  >
                    <option value="کیلوگرم">کیلوگرم</option>
                    <option value="تن">تن</option>
                    <option value="شاخه">شاخه</option>
                    <option value="متر">متر</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    حالت
                  </label>
                  <select
                    value={formData.state}
                    onChange={(e) => handleChange("state", e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                  >
                    <option value="">—</option>
                    <option value="شاخه ۱۲ متری">شاخه ۱۲ متری</option>
                    <option value="شاخه ۶ متری">شاخه ۶ متری</option>
                    <option value="رول">رول</option>
                    <option value="شیت">شیت</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    محل بارگیری
                  </label>
                  <input
                    type="text"
                    value={formData.loading_place}
                    onChange={(e) =>
                      handleChange("loading_place", e.target.value)
                    }
                    placeholder="کارخانه"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    وضعیت نشر
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                  >
                    <option value="draft">پیش‌نویس</option>
                    <option value="published">منتشر شده</option>
                    <option value="archived">آرشیو</option>
                  </select>
                </div>
              </div>

              {/* تصویر اصلی */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  تصویر محصول
                </label>
                <div className="flex items-start gap-4">
                  {imagePreview && (
                    <div className="relative w-24 h-24 rounded-xl overflow-hidden border-2 border-gray-200 flex-shrink-0">
                      <img
                        src={imagePreview}
                        alt="preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          handleChange("main_image", null);
                          setImagePreview(null);
                        }}
                        className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white rounded w-5 h-5 flex items-center justify-center"
                      >
                        <svg
                          className="w-3 h-3"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>
                  )}
                  <label className="flex-1 cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      JPG، PNG یا WebP
                    </p>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* ── Tab: توضیحات ─────────────────────────────────────────────────── */}
          {activeTab === "details" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  توضیحات (فارسی) <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.description_fa || formData.description}
                  onChange={(e) => {
                    handleChange("description_fa", e.target.value);
                    handleChange("description", e.target.value);
                  }}
                  rows={5}
                  dir="rtl"
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  توضیحات (English)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  rows={4}
                  dir="ltr"
                  placeholder="Product description..."
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  گواهینامه‌ها (با کاما جدا کنید)
                </label>
                <input
                  type="text"
                  value={
                    Array.isArray(formData.certifications)
                      ? formData.certifications.join(", ")
                      : ""
                  }
                  onChange={(e) =>
                    handleChange(
                      "certifications",
                      e.target.value.split(",").map((s) => s.trim()),
                    )
                  }
                  placeholder="ISO 9001, ASTM A36"
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
            </div>
          )}

          {/* ── Tab: قیمت‌گذاری ──────────────────────────────────────────────── */}
          {activeTab === "pricing" && (
            <div className="space-y-5">
              {/* Dual Pricing */}
              <div className="bg-gray-50 rounded-xl border border-gray-200 p-5">
                <h3 className="text-sm font-bold text-gray-800 mb-4">
                  سیستم قیمت دوگانه
                </h3>

                {/* قیمت اسکرپ */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    قیمت اسکرپ‌شده (ربات) — تومان
                  </label>
                  <input
                    type="number"
                    value={formData.scraped_price}
                    onChange={(e) =>
                      handleChange("scraped_price", e.target.value)
                    }
                    min="0"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    این مقدار به‌صورت خودکار توسط اسکریپر به‌روز می‌شود
                  </p>
                </div>

                {/* toggle */}
                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 mb-4">
                  <ToggleSwitch
                    checked={formData.is_manual_override}
                    onChange={() =>
                      handleChange(
                        "is_manual_override",
                        !formData.is_manual_override,
                      )
                    }
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      قیمت دستی
                    </p>
                    <p className="text-xs text-gray-500">
                      {formData.is_manual_override
                        ? "فعال — قیمت زیر برای کاربران نمایش داده می‌شود"
                        : "غیرفعال — قیمت ربات نمایش داده می‌شود"}
                    </p>
                  </div>
                </div>

                {/* قیمت دستی */}
                {formData.is_manual_override && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      قیمت دستی — تومان
                    </label>
                    <input
                      type="number"
                      value={formData.manual_price}
                      onChange={(e) =>
                        handleChange("manual_price", e.target.value)
                      }
                      min="0"
                      className="w-full px-3 py-2.5 border border-orange-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 bg-orange-50 text-sm"
                    />
                  </div>
                )}

                {/* قیمت موثر */}
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      قیمت نمایشی به کاربر:
                    </span>
                    <span className="font-bold text-blue-800 tabular-nums">
                      {(formData.is_manual_override
                        ? Number(formData.manual_price)
                        : Number(formData.scraped_price)
                      ).toLocaleString("fa-IR")}{" "}
                      تومان
                    </span>
                  </div>
                </div>
              </div>

              {/* سایر فیلدهای فروش */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    حداقل سفارش
                  </label>
                  <input
                    type="number"
                    value={formData.minimum_order_quantity}
                    onChange={(e) =>
                      handleChange("minimum_order_quantity", e.target.value)
                    }
                    min="1"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    زمان تحویل (روز)
                  </label>
                  <input
                    type="number"
                    value={formData.lead_time_days}
                    onChange={(e) =>
                      handleChange("lead_time_days", e.target.value)
                    }
                    min="0"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
              </div>

              {/* محصول ویژه */}
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => handleChange("featured", e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300"
                />
                <span className="text-sm font-medium text-gray-700">
                  محصول ویژه (Featured)
                </span>
              </label>
            </div>
          )}

          {/* ── Tab: SEO ─────────────────────────────────────────────────────── */}
          {activeTab === "seo" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  عنوان SEO
                </label>
                <input
                  type="text"
                  value={formData.seo_title}
                  onChange={(e) => handleChange("seo_title", e.target.value)}
                  maxLength={60}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
                <p className="text-xs text-gray-400 mt-1">
                  {formData.seo_title?.length || 0}/60
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  توضیحات Meta
                </label>
                <textarea
                  value={formData.seo_description}
                  onChange={(e) =>
                    handleChange("seo_description", e.target.value)
                  }
                  maxLength={160}
                  rows={3}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                />
                <p className="text-xs text-gray-400 mt-1">
                  {formData.seo_description?.length || 0}/160
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ── دکمه‌های فرم ──────────────────────────────────────────────────── */}
        <div className="flex items-center justify-end gap-3 mt-8 pt-5 border-t border-gray-100">
          <button
            type="button"
            onClick={handleCloseDialog}
            disabled={isSubmitting}
            className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors text-sm disabled:opacity-50"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors text-sm"
          >
            {isSubmitting && (
              <svg
                className="w-4 h-4 animate-spin"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            )}
            {editingProduct ? "ذخیره تغییرات" : "ایجاد محصول"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
