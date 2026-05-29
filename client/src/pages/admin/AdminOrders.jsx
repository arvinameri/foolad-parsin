// client/src/pages/admin/AdminOrders.jsx
import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import client from "../../api/axios";
import {
  Loader2,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Trash2,
  Eye,
  Search,
  AlertCircle,
  User,
  Building2,
  Mail,
  Phone,
  MapPin,
  Package,
  MessageSquare,
  StickyNote,
  Hash,
  CalendarDays,
  Save,
  X,
  ShoppingCart,
  Factory,
  Ruler,
  Coins,
  Weight,
  Layers,
  ChevronDown,
  RefreshCw,
} from "lucide-react";

/* ═══════════════════════════════════════════════════
   وضعیت‌ها و تنظیمات ثابت
   ═══════════════════════════════════════════════════ */

const STATUS_CONFIG = {
  pending: {
    label: "در انتظار بررسی",
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
    icon: Clock,
    dot: "bg-blue-500",
  },
  quoted: {
    label: "قیمت‌گذاری شده",
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    icon: AlertCircle,
    dot: "bg-amber-500",
  },
  accepted: {
    label: "تأیید شده",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
    icon: CheckCircle,
    dot: "bg-emerald-500",
  },
  rejected: {
    label: "رد شده",
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-200",
    icon: XCircle,
    dot: "bg-red-500",
  },
  completed: {
    label: "تکمیل شده",
    bg: "bg-purple-50",
    text: "text-purple-700",
    border: "border-purple-200",
    icon: CheckCircle,
    dot: "bg-purple-500",
  },
};

const getStatusConfig = (status) =>
  STATUS_CONFIG[status] || {
    label: status || "نامشخص",
    bg: "bg-gray-50",
    text: "text-gray-700",
    border: "border-gray-200",
    icon: Clock,
    dot: "bg-gray-500",
  };

/* ═══════════════════════════════════════════════════
   توابع کمکی
   ═══════════════════════════════════════════════════ */

const formatPrice = (price) => {
  if (!price) return "—";
  return Number(price).toLocaleString("fa-IR") + " تومان";
};

const formatDate = (dateString) => {
  if (!dateString) return "—";
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return "—";
  }
};

const formatDateShort = (dateString) => {
  if (!dateString) return "—";
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  } catch {
    return "—";
  }
};

/* ═══════════════════════════════════════════════════
   کامپوننت اصلی
   ═══════════════════════════════════════════════════ */

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(null);
  const [adminNote, setAdminNote] = useState("");
  const [isSavingNote, setIsSavingNote] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (selectedOrder) {
      setAdminNote(selectedOrder.adminNote || "");
    }
  }, [selectedOrder]);

  // ────── API ──────

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const response = await client.get("/orders");
      const data = response.data?.data || response.data;
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("خطا در دریافت سفارشات:", error);
      toast.error("خطا در بارگذاری لیست سفارشات");
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setIsUpdatingStatus(orderId);
      await client.put(`/orders/${orderId}`, { status: newStatus });
      toast.success("وضعیت سفارش با موفقیت بروزرسانی شد");

      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o)),
      );

      if (selectedOrder?._id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (error) {
      console.error("خطا در تغییر وضعیت:", error);
      toast.error("خطا در بروزرسانی وضعیت سفارش");
    } finally {
      setIsUpdatingStatus(null);
    }
  };

  const handleSaveAdminNote = async () => {
    if (!selectedOrder) return;
    try {
      setIsSavingNote(true);
      await client.put(`/orders/${selectedOrder._id}`, {
        adminNote: adminNote,
      });
      toast.success("یادداشت ادمین با موفقیت ذخیره شد");

      setSelectedOrder((prev) => ({ ...prev, adminNote }));
      setOrders((prev) =>
        prev.map((o) =>
          o._id === selectedOrder._id ? { ...o, adminNote } : o,
        ),
      );
    } catch (error) {
      console.error("خطا در ذخیره یادداشت:", error);
      toast.error("خطا در ذخیره یادداشت");
    } finally {
      setIsSavingNote(false);
    }
  };

  const handleDeleteOrder = async (orderId, quoteNumber) => {
    if (
      !window.confirm(
        `آیا از حذف سفارش "${quoteNumber}" مطمئن هستید؟\nاین عملیات قابل بازگشت نیست.`,
      )
    )
      return;

    try {
      await client.delete(`/orders/${orderId}`);
      toast.success("سفارش با موفقیت حذف شد");
      setOrders((prev) => prev.filter((o) => o._id !== orderId));
      if (selectedOrder?._id === orderId) setSelectedOrder(null);
    } catch (error) {
      console.error("خطا در حذف سفارش:", error);
      toast.error("خطا در حذف سفارش");
    }
  };

  // ────── فیلتر و آمار ──────

  const filteredOrders = orders.filter((order) => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      (order.fullName || "").toLowerCase().includes(query) ||
      (order.email || "").toLowerCase().includes(query) ||
      (order.company || "").toLowerCase().includes(query) ||
      (order.phone || "").includes(query) ||
      (order.quoteNumber || "").toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    quoted: orders.filter((o) => o.status === "quoted").length,
    accepted: orders.filter((o) => o.status === "accepted").length,
  };

  // ────── محاسبه مجموع قیمت سفارش ──────

  const calcOrderTotal = (items) => {
    if (!items || items.length === 0) return 0;
    return items.reduce((sum, item) => {
      const price = item.productSnapshot?.price || 0;
      const qty = item.quantity || 1;
      return sum + price * qty;
    }, 0);
  };

  /* ═══════════════════════════════════════════════════
     رندر
     ═══════════════════════════════════════════════════ */

  return (
    <div className="space-y-6" dir="rtl">
      {/* ── هدر صفحه ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
            <ShoppingCart className="w-7 h-7 text-blue-600" />
            مدیریت سفارشات
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            مشاهده و مدیریت درخواست‌های استعلام قیمت مشتریان
          </p>
        </div>
        <button
          onClick={fetchOrders}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          بروزرسانی
        </button>
      </div>

      {/* ── کارت‌های آمار ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "کل درخواست‌ها",
            value: stats.total,
            icon: FileText,
            color: "from-slate-500 to-slate-600",
            bg: "bg-slate-50",
          },
          {
            label: "در انتظار بررسی",
            value: stats.pending,
            icon: Clock,
            color: "from-blue-500 to-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "قیمت‌گذاری شده",
            value: stats.quoted,
            icon: AlertCircle,
            color: "from-amber-500 to-amber-600",
            bg: "bg-amber-50",
          },
          {
            label: "تأیید شده",
            value: stats.accepted,
            icon: CheckCircle,
            color: "from-emerald-500 to-emerald-600",
            bg: "bg-emerald-50",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">
                  {stat.label}
                </p>
                <p className="text-2xl font-extrabold text-gray-900">
                  {stat.value.toLocaleString("fa-IR")}
                </p>
              </div>
              <div
                className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-sm`}
              >
                <stat.icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── کارت اصلی جدول ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        {/* فیلترها */}
        <div className="p-5 border-b border-gray-100">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="جستجو بر اساس نام، ایمیل، شرکت، تلفن یا شماره استعلام..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 text-sm transition-all"
              />
            </div>
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none pl-8 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white text-gray-700 text-sm cursor-pointer min-w-[170px] transition-all"
              >
                <option value="all">همه وضعیت‌ها</option>
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                  <option key={key} value={key}>
                    {cfg.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* جدول سفارشات */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50/80">
                <th className="px-5 py-3.5 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">
                  شماره استعلام
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">
                  مشتری
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-bold text-gray-500 uppercase tracking-wider hidden md:table-cell">
                  شرکت
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-bold text-gray-500 uppercase tracking-wider hidden lg:table-cell">
                  شهر
                </th>
                <th className="px-5 py-3.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">
                  تعداد اقلام
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-bold text-gray-500 uppercase tracking-wider hidden lg:table-cell">
                  تاریخ
                </th>
                <th className="px-5 py-3.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">
                  وضعیت
                </th>
                <th className="px-5 py-3.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
                    <p className="text-sm text-gray-500">
                      در حال بارگذاری سفارشات...
                    </p>
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center">
                    <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-500 font-medium">
                      سفارشی یافت نشد
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {searchQuery || statusFilter !== "all"
                        ? "فیلترهای جستجو را تغییر دهید"
                        : "هنوز سفارشی ثبت نشده است"}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const sc = getStatusConfig(order.status);
                  return (
                    <tr
                      key={order._id}
                      className="hover:bg-blue-50/30 transition-colors group"
                    >
                      {/* شماره استعلام */}
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg">
                          <Hash className="w-3.5 h-3.5" />
                          {order.quoteNumber || order._id?.slice(-6)}
                        </span>
                      </td>

                      {/* مشتری */}
                      <td className="px-5 py-4">
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">
                            {order.fullName || "بدون نام"}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5 ltr-text">
                            {order.email || "—"}
                          </p>
                        </div>
                      </td>

                      {/* شرکت */}
                      <td className="px-5 py-4 hidden md:table-cell">
                        <span className="text-sm text-gray-600">
                          {order.company || "—"}
                        </span>
                      </td>

                      {/* شهر */}
                      <td className="px-5 py-4 hidden lg:table-cell">
                        <span className="text-sm text-gray-600">
                          {order.city || "—"}
                        </span>
                      </td>

                      {/* تعداد اقلام */}
                      <td className="px-5 py-4 text-center">
                        <span className="inline-flex items-center justify-center w-8 h-8 bg-gray-100 rounded-full text-sm font-bold text-gray-700">
                          {(order.items?.length || 0).toLocaleString("fa-IR")}
                        </span>
                      </td>

                      {/* تاریخ */}
                      <td className="px-5 py-4 hidden lg:table-cell">
                        <span className="text-sm text-gray-500">
                          {formatDateShort(order.createdAt)}
                        </span>
                      </td>

                      {/* وضعیت */}
                      <td className="px-5 py-4 text-center">
                        <select
                          value={order.status || "pending"}
                          onChange={(e) =>
                            handleStatusChange(order._id, e.target.value)
                          }
                          disabled={isUpdatingStatus === order._id}
                          className={`px-3 py-1.5 text-xs font-bold rounded-lg border cursor-pointer transition-all disabled:opacity-50 disabled:cursor-wait
                            ${sc.bg} ${sc.text} ${sc.border} hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                        >
                          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                            <option key={key} value={key}>
                              {cfg.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* عملیات */}
                      <td className="px-5 py-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                            title="مشاهده جزئیات"
                          >
                            <Eye className="w-4.5 h-4.5" />
                          </button>
                          <button
                            onClick={() =>
                              handleDeleteOrder(
                                order._id,
                                order.quoteNumber || order._id?.slice(-6),
                              )
                            }
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                            title="حذف سفارش"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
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

        {/* شمارنده نتایج */}
        {!isLoading && filteredOrders.length > 0 && (
          <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/50">
            <p className="text-xs text-gray-500">
              نمایش{" "}
              <span className="font-bold text-gray-700">
                {filteredOrders.length.toLocaleString("fa-IR")}
              </span>{" "}
              از{" "}
              <span className="font-bold text-gray-700">
                {orders.length.toLocaleString("fa-IR")}
              </span>{" "}
              سفارش
            </p>
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════════
          مودال جزئیات سفارش
         ═══════════════════════════════════════════════ */}
      {selectedOrder && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedOrder(null);
          }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-hidden flex flex-col"
            dir="rtl"
          >
            {/* ── هدر مودال ── */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100 bg-gradient-to-l from-blue-50 to-white shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-gray-900">
                    جزئیات درخواست استعلام
                  </h2>
                  <p className="text-xs text-gray-500 font-mono mt-0.5">
                    {selectedOrder.quoteNumber}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* ── بدنه مودال ── */}
            <div className="overflow-y-auto flex-1 p-5 space-y-6">
              {/* وضعیت و تاریخ */}
              <div className="flex flex-wrap items-center gap-3">
                {(() => {
                  const sc = getStatusConfig(selectedOrder.status);
                  return (
                    <span
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold ${sc.bg} ${sc.text} ${sc.border} border`}
                    >
                      <span className={`w-2 h-2 rounded-full ${sc.dot}`}></span>
                      {sc.label}
                    </span>
                  );
                })()}
                <span className="text-sm text-gray-500 flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4" />
                  {formatDate(selectedOrder.createdAt)}
                </span>
              </div>

              {/* اطلاعات مشتری */}
              <div className="bg-gray-50 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-500" />
                  اطلاعات مشتری
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      icon: User,
                      label: "نام و نام خانوادگی",
                      value: selectedOrder.fullName,
                    },
                    {
                      icon: Building2,
                      label: "شرکت",
                      value: selectedOrder.company,
                    },
                    {
                      icon: Mail,
                      label: "ایمیل",
                      value: selectedOrder.email,
                      ltr: true,
                    },
                    {
                      icon: Phone,
                      label: "تلفن",
                      value: selectedOrder.phone,
                      ltr: true,
                    },
                    {
                      icon: MapPin,
                      label: "شهر",
                      value: selectedOrder.city,
                    },
                  ]
                    .filter((f) => f.value)
                    .map((field) => (
                      <div
                        key={field.label}
                        className="flex items-center gap-3"
                      >
                        <div className="w-9 h-9 bg-white rounded-lg border border-gray-200 flex items-center justify-center shrink-0">
                          <field.icon className="w-4 h-4 text-gray-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-gray-500">{field.label}</p>
                          <p
                            className={`text-sm font-semibold text-gray-900 truncate ${
                              field.ltr ? "direction-ltr text-left" : ""
                            }`}
                            style={field.ltr ? { direction: "ltr" } : {}}
                          >
                            {field.value}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* یادداشت عمومی مشتری */}
              {selectedOrder.generalNote && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                  <h3 className="text-sm font-bold text-amber-800 mb-2 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    یادداشت مشتری
                  </h3>
                  <p className="text-sm text-amber-900 leading-relaxed whitespace-pre-wrap">
                    {selectedOrder.generalNote}
                  </p>
                </div>
              )}

              {/* جدول محصولات درخواست شده */}
              <div>
                <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <Package className="w-4 h-4 text-gray-500" />
                  محصولات درخواست شده
                  <span className="mr-auto text-xs font-medium text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">
                    {(selectedOrder.items?.length || 0).toLocaleString("fa-IR")}{" "}
                    قلم
                  </span>
                </h3>
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="px-4 py-3 text-right text-xs font-bold text-gray-500">
                            ردیف
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-bold text-gray-500">
                            نام محصول
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-bold text-gray-500">
                            کارخانه
                          </th>
                          <th className="px-4 py-3 text-center text-xs font-bold text-gray-500">
                            ضخامت
                          </th>
                          <th className="px-4 py-3 text-center text-xs font-bold text-gray-500">
                            وزن
                          </th>
                          <th className="px-4 py-3 text-center text-xs font-bold text-gray-500">
                            تعداد
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-gray-500">
                            قیمت واحد
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-gray-500">
                            جمع
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {selectedOrder.items?.length > 0 ? (
                          selectedOrder.items.map((item, idx) => {
                            const snap = item.productSnapshot || {};
                            const price = snap.price || 0;
                            const qty = item.quantity || 1;
                            return (
                              <React.Fragment key={item._id || idx}>
                                <tr className="hover:bg-blue-50/30 transition-colors">
                                  <td className="px-4 py-3 text-sm text-gray-400 font-mono">
                                    {(idx + 1).toLocaleString("fa-IR")}
                                  </td>
                                  <td className="px-4 py-3">
                                    <div>
                                      <p className="text-sm font-semibold text-gray-900">
                                        {snap.name || "محصول ناشناس"}
                                      </p>
                                      <div className="flex flex-wrap gap-1.5 mt-1">
                                        {snap.categoryTitle && (
                                          <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                                            {snap.categoryTitle}
                                          </span>
                                        )}
                                        {snap.level2 && (
                                          <span className="text-[10px] bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full font-medium">
                                            {snap.level2}
                                          </span>
                                        )}
                                        {snap.grade && (
                                          <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full font-medium">
                                            {snap.grade}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-600">
                                    {snap.factory || "—"}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-600 text-center">
                                    {snap.thickness
                                      ? snap.thickness + " میلی‌متر"
                                      : "—"}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-600 text-center">
                                    {snap.weight
                                      ? snap.weight.toLocaleString("fa-IR") +
                                        " " +
                                        (snap.unit || "کیلوگرم")
                                      : "—"}
                                  </td>
                                  <td className="px-4 py-3 text-center">
                                    <span className="inline-flex items-center justify-center min-w-[28px] h-7 bg-gray-100 rounded-lg text-sm font-bold text-gray-700">
                                      {qty.toLocaleString("fa-IR")}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-600 text-left font-mono">
                                    {price ? formatPrice(price) : "—"}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-900 text-left font-mono font-bold">
                                    {price ? formatPrice(price * qty) : "—"}
                                  </td>
                                </tr>
                                {/* یادداشت آیتم */}
                                {item.userNote && (
                                  <tr className="bg-yellow-50/50">
                                    <td></td>
                                    <td
                                      colSpan={7}
                                      className="px-4 py-2 text-xs text-amber-700"
                                    >
                                      <span className="inline-flex items-center gap-1">
                                        <MessageSquare className="w-3 h-3" />
                                        یادداشت: {item.userNote}
                                      </span>
                                    </td>
                                  </tr>
                                )}
                              </React.Fragment>
                            );
                          })
                        ) : (
                          <tr>
                            <td
                              colSpan={8}
                              className="py-8 text-center text-gray-400 text-sm"
                            >
                              محصولی در این سفارش ثبت نشده
                            </td>
                          </tr>
                        )}
                      </tbody>

                      {/* جمع کل */}
                      {selectedOrder.items?.length > 0 && (
                        <tfoot>
                          <tr className="bg-gray-50 border-t-2 border-gray-200">
                            <td
                              colSpan={7}
                              className="px-4 py-3 text-left text-sm font-bold text-gray-700"
                            >
                              جمع کل (تخمینی):
                            </td>
                            <td className="px-4 py-3 text-left text-sm font-extrabold text-blue-700 font-mono">
                              {formatPrice(calcOrderTotal(selectedOrder.items))}
                            </td>
                          </tr>
                        </tfoot>
                      )}
                    </table>
                  </div>
                </div>
              </div>

              {/* یادداشت ادمین */}
              <div className="bg-slate-50 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <StickyNote className="w-4 h-4 text-gray-500" />
                  یادداشت ادمین
                  <span className="text-[10px] font-normal text-gray-400 mr-1">
                    (فقط قابل مشاهده توسط ادمین)
                  </span>
                </h3>
                <textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="یادداشت داخلی خود را اینجا بنویسید..."
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none text-sm transition-all"
                />
                <button
                  onClick={handleSaveAdminNote}
                  disabled={isSavingNote}
                  className="mt-2 flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-wait"
                >
                  {isSavingNote ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  ذخیره یادداشت
                </button>
              </div>
            </div>

            {/* ── فوتر مودال ── */}
            <div className="flex items-center justify-between gap-3 p-5 border-t border-gray-100 bg-gray-50/50 shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">تغییر وضعیت:</span>
                <select
                  value={selectedOrder.status || "pending"}
                  onChange={(e) =>
                    handleStatusChange(selectedOrder._id, e.target.value)
                  }
                  disabled={isUpdatingStatus === selectedOrder._id}
                  className="px-3 py-2 text-sm font-bold border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white cursor-pointer disabled:opacity-50"
                >
                  {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                    <option key={key} value={key}>
                      {cfg.label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-5 py-2.5 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-100 text-sm font-medium transition-colors"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
