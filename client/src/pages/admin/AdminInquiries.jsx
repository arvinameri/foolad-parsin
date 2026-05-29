// مسیر فایل: client/src/pages/admin/AdminInquiries.jsx

import React, { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import client from "../../api/axios";
import {
  Loader2,
  Mail,
  MailOpen,
  Trash2,
  X,
  Eye,
  Search,
  MessageSquare,
  Save,
  Send,
  Phone,
  Building2,
  MapPin,
  Clock,
  AlertCircle,
  CheckCircle2,
  Archive,
  Filter,
  RefreshCw,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Copy,
  MailCheck,
  MailX,
  User,
  FileText,
  Hash,
} from "lucide-react";

// ==========================================
// نقشه‌های ثابت برای نمایش فارسی
// ==========================================
const SUBJECT_LABELS = {
  general: "سوالات عمومی",
  products: "اطلاعات محصولات",
  quote: "درخواست پیش‌فاکتور",
  pricing: "مذاکره قیمت",
  shipping: "حمل و نقل",
  partnership: "همکاری تجاری",
  complaint: "شکایات و پیگیری",
  technical: "مشاوره فنی",
  other: "سایر موارد",
};

const SUBJECT_ICONS = {
  general: "💬",
  products: "📦",
  quote: "📋",
  pricing: "💰",
  shipping: "🚚",
  partnership: "🤝",
  complaint: "📞",
  technical: "🔧",
  other: "📝",
};

const STATUS_LABELS = {
  new: "جدید",
  read: "خوانده شده",
  replied: "پاسخ داده شده",
  archived: "آرشیو شده",
};

const STATUS_COLORS = {
  new: "bg-blue-100 text-blue-700 border-blue-200",
  read: "bg-slate-100 text-slate-600 border-slate-200",
  replied: "bg-green-100 text-green-700 border-green-200",
  archived: "bg-orange-100 text-orange-700 border-orange-200",
};

const STATUS_DOT_COLORS = {
  new: "bg-blue-500",
  read: "bg-slate-400",
  replied: "bg-green-500",
  archived: "bg-orange-400",
};

const ITEMS_PER_PAGE = 15;

// ==========================================
// کامپوننت اصلی
// ==========================================
export default function AdminInquiries() {
  // --- State‌ها ---
  const [inquiries, setInquiries] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [adminNote, setAdminNote] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // پاسخ ایمیلی
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyMessage, setReplyMessage] = useState("");
  const [isSendingReply, setIsSendingReply] = useState(false);

  // ==========================================
  // دریافت پیام‌ها از سرور
  // ==========================================
  const fetchInquiries = async () => {
    try {
      setIsLoading(true);
      const response = await client.get("/contact");
      const data = response.data;

      if (Array.isArray(data)) {
        setInquiries(data);
      } else if (data.contacts) {
        setInquiries(data.contacts);
      } else {
        setInquiries([]);
      }
    } catch (error) {
      console.error("Failed to fetch inquiries:", error);
      toast.error("خطا در دریافت پیام‌ها");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  // ==========================================
  // فیلتر کردن لیست
  // ==========================================
  const filteredInquiries = useMemo(() => {
    return inquiries.filter((inq) => {
      if (statusFilter !== "all" && inq.status !== statusFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = inq.name?.toLowerCase().includes(q);
        const matchEmail = inq.email?.toLowerCase().includes(q);
        const matchPhone = inq.phone?.includes(q);
        const matchCompany = inq.company?.toLowerCase().includes(q);
        const matchMessage = inq.message?.toLowerCase().includes(q);
        if (
          !matchName &&
          !matchEmail &&
          !matchPhone &&
          !matchCompany &&
          !matchMessage
        )
          return false;
      }

      return true;
    });
  }, [inquiries, statusFilter, searchQuery]);

  // ==========================================
  // صفحه‌بندی client-side
  // ==========================================
  const totalPages = Math.ceil(filteredInquiries.length / ITEMS_PER_PAGE);

  const paginatedInquiries = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredInquiries.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredInquiries, currentPage]);

  // ریست صفحه هنگام تغییر فیلتر
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, searchQuery]);

  // ==========================================
  // آمار وضعیت‌ها
  // ==========================================
  const stats = useMemo(() => {
    return {
      total: inquiries.length,
      new: inquiries.filter((i) => i.status === "new").length,
      read: inquiries.filter((i) => i.status === "read").length,
      replied: inquiries.filter((i) => i.status === "replied").length,
      archived: inquiries.filter((i) => i.status === "archived").length,
    };
  }, [inquiries]);

  // ==========================================
  // باز کردن جزئیات پیام
  // ==========================================
  const handleOpenInquiry = async (inquiry) => {
    setSelectedInquiry(inquiry);
    setAdminNote(inquiry.admin_notes || "");
    setShowReplyBox(false);
    setReplyMessage("");

    if (inquiry.status === "new") {
      try {
        await client.put(`/contact/${inquiry._id}/status`, { status: "read" });
        setInquiries((prev) =>
          prev.map((item) =>
            item._id === inquiry._id ? { ...item, status: "read" } : item,
          ),
        );
        setSelectedInquiry((prev) =>
          prev ? { ...prev, status: "read" } : prev,
        );
      } catch (error) {
        console.error("Auto-read update failed", error);
      }
    }
  };

  // ==========================================
  // بستن مودال
  // ==========================================
  const closeModal = () => {
    setSelectedInquiry(null);
    setShowReplyBox(false);
    setReplyMessage("");
    setAdminNote("");
  };

  // ==========================================
  // تغییر وضعیت
  // ==========================================
  const handleStatusChange = async (id, newStatus) => {
    try {
      setIsUpdating(true);
      await client.put(`/contact/${id}/status`, { status: newStatus });
      toast.success(`وضعیت به «${STATUS_LABELS[newStatus]}» تغییر کرد`);

      setInquiries((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, status: newStatus } : item,
        ),
      );
      if (selectedInquiry && selectedInquiry._id === id) {
        setSelectedInquiry((prev) =>
          prev ? { ...prev, status: newStatus } : prev,
        );
      }
    } catch (error) {
      toast.error("خطا در تغییر وضعیت");
    } finally {
      setIsUpdating(false);
    }
  };

  // ==========================================
  // ذخیره یادداشت ادمین
  // ==========================================
  const handleSaveNote = async () => {
    if (!selectedInquiry) return;
    try {
      setIsUpdating(true);
      await client.put(`/contact/${selectedInquiry._id}/status`, {
        admin_notes: adminNote,
      });
      toast.success("یادداشت ذخیره شد");

      setInquiries((prev) =>
        prev.map((item) =>
          item._id === selectedInquiry._id
            ? { ...item, admin_notes: adminNote }
            : item,
        ),
      );
      setSelectedInquiry((prev) =>
        prev ? { ...prev, admin_notes: adminNote } : prev,
      );
    } catch (error) {
      toast.error("خطا در ذخیره یادداشت");
    } finally {
      setIsUpdating(false);
    }
  };

  // ==========================================
  // ارسال پاسخ ایمیلی
  // ==========================================
  const handleSendReply = async () => {
    if (!replyMessage.trim()) {
      toast.error("لطفاً متن پاسخ را بنویسید");
      return;
    }

    if (!selectedInquiry.email) {
      toast.error(
        "این کاربر ایمیلی ثبت نکرده است. امکان ارسال ایمیل وجود ندارد.",
      );
      return;
    }

    try {
      setIsSendingReply(true);
      const subjectLabel =
        SUBJECT_LABELS[selectedInquiry.subject] || selectedInquiry.subject;

      const result = await client.post(
        `/contact/${selectedInquiry._id}/reply`,
        {
          replyMessage: replyMessage,
          replySubject: `پاسخ به درخواست شما - ${subjectLabel} | فولاد پارسین`,
        },
      );

      if (result.data?.emailSent) {
        toast.success(`✅ ایمیل پاسخ به ${selectedInquiry.email} ارسال شد`);
      } else {
        toast.success("پاسخ ذخیره شد (بدون ایمیل)");
      }

      setInquiries((prev) =>
        prev.map((item) =>
          item._id === selectedInquiry._id
            ? { ...item, status: "replied" }
            : item,
        ),
      );
      setSelectedInquiry((prev) =>
        prev ? { ...prev, status: "replied" } : prev,
      );

      setShowReplyBox(false);
      setReplyMessage("");
    } catch (error) {
      console.error("Reply error:", error);
      toast.error(error.response?.data?.message || "خطا در ارسال ایمیل پاسخ");
    } finally {
      setIsSendingReply(false);
    }
  };

  // ==========================================
  // حذف پیام
  // ==========================================
  const handleDelete = async (id) => {
    try {
      await client.delete(`/contact/${id}`);
      toast.success("پیام با موفقیت حذف شد");
      setInquiries((prev) => prev.filter((item) => item._id !== id));
      if (selectedInquiry && selectedInquiry._id === id) {
        closeModal();
      }
    } catch (error) {
      toast.error("خطا در حذف پیام");
    }
  };

  // ==========================================
  // کپی به کلیپ‌بورد
  // ==========================================
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success("کپی شد!");
    });
  };

  // ==========================================
  // فرمت تاریخ
  // ==========================================
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      return new Date(dateString).toLocaleDateString("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return "-";
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "-";
    try {
      return new Date(dateString).toLocaleDateString("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "-";
    }
  };

  // ==========================================
  // رندر
  // ==========================================
  return (
    <div className="space-y-6">
      {/* ========== Page Header ========== */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-[#1F4788] rounded-xl flex items-center justify-center">
              <Mail className="w-5 h-5 text-white" />
            </div>
            مدیریت پیام‌ها
          </h1>
          <p className="text-sm text-gray-500 mt-1 mr-[52px]">
            صندوق ورودی پیام‌های فرم تماس با ما
          </p>
        </div>

        <button
          onClick={fetchInquiries}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-medium transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          بارگذاری مجدد
        </button>
      </div>

      {/* ========== آمار سریع ========== */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          {
            key: "all",
            label: "کل پیام‌ها",
            count: stats.total,
            color: "bg-slate-50 border-slate-200 text-slate-700",
            icon: MessageSquare,
          },
          {
            key: "new",
            label: "جدید",
            count: stats.new,
            color: "bg-blue-50 border-blue-200 text-blue-700",
            icon: Mail,
          },
          {
            key: "read",
            label: "خوانده شده",
            count: stats.read,
            color: "bg-slate-50 border-slate-200 text-slate-600",
            icon: MailOpen,
          },
          {
            key: "replied",
            label: "پاسخ داده شده",
            count: stats.replied,
            color: "bg-green-50 border-green-200 text-green-700",
            icon: CheckCircle2,
          },
          {
            key: "archived",
            label: "آرشیو",
            count: stats.archived,
            color: "bg-orange-50 border-orange-200 text-orange-700",
            icon: Archive,
          },
        ].map((stat) => (
          <button
            key={stat.key}
            onClick={() =>
              setStatusFilter(statusFilter === stat.key ? "all" : stat.key)
            }
            className={`p-4 rounded-xl border-2 transition-all text-right ${
              statusFilter === stat.key
                ? stat.color + " ring-2 ring-offset-1 ring-current shadow-sm"
                : "bg-white border-gray-100 hover:border-gray-200"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <stat.icon className="w-5 h-5 opacity-60" />
              <span className="text-2xl font-extrabold">{stat.count}</span>
            </div>
            <span className="text-xs font-medium opacity-80">{stat.label}</span>
          </button>
        ))}
      </div>

      {/* ========== جدول اصلی ========== */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        {/* سرچ و فیلتر */}
        <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="جستجو در نام، ایمیل، شماره، شرکت یا متن پیام..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788]/30 focus:border-[#1F4788] transition-all text-sm"
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Filter className="w-4 h-4" />
            <span>{filteredInquiries.length} پیام</span>
          </div>
        </div>

        {/* جدول */}
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-50/80 border-b border-gray-100">
              <tr>
                <th className="px-5 py-4 text-xs font-bold text-gray-500 w-8"></th>
                <th className="px-5 py-4 text-xs font-bold text-gray-500">
                  فرستنده
                </th>
                <th className="px-5 py-4 text-xs font-bold text-gray-500">
                  ایمیل
                </th>
                <th className="px-5 py-4 text-xs font-bold text-gray-500">
                  موضوع
                </th>
                <th className="px-5 py-4 text-xs font-bold text-gray-500">
                  استان
                </th>
                <th className="px-5 py-4 text-xs font-bold text-gray-500">
                  تاریخ
                </th>
                <th className="px-5 py-4 text-xs font-bold text-gray-500">
                  وضعیت
                </th>
                <th className="px-5 py-4 text-xs font-bold text-gray-500 text-left">
                  عملیات
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-50">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="text-center py-16">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#1F4788] mb-3" />
                    <p className="text-sm text-gray-400">در حال بارگذاری...</p>
                  </td>
                </tr>
              ) : paginatedInquiries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-16">
                    <MessageSquare className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-400 font-medium">
                      هیچ پیامی یافت نشد
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedInquiries.map((inq) => (
                  <tr
                    key={inq._id}
                    className={`hover:bg-blue-50/30 transition-colors cursor-pointer ${
                      inq.status === "new" ? "bg-blue-50/40 font-medium" : ""
                    }`}
                    onClick={() => handleOpenInquiry(inq)}
                  >
                    {/* نشانگر جدید */}
                    <td className="px-5 py-4">
                      {inq.status === "new" && (
                        <div className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></div>
                      )}
                    </td>

                    {/* فرستنده */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 flex-shrink-0">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-gray-900 text-sm">
                            {inq.name}
                          </div>
                          {inq.company && (
                            <div className="text-xs text-gray-400">
                              {inq.company}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* ایمیل */}
                    <td className="px-5 py-4">
                      {inq.email ? (
                        <div className="flex items-center gap-1.5">
                          <MailCheck className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                          <span
                            className="text-sm text-gray-600 truncate max-w-[180px]"
                            dir="ltr"
                            title={inq.email}
                          >
                            {inq.email}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <MailX className="w-3.5 h-3.5 text-gray-300 flex-shrink-0" />
                          <span className="text-xs text-gray-400">ندارد</span>
                        </div>
                      )}
                    </td>

                    {/* موضوع */}
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 text-sm text-gray-700">
                        <span className="text-base">
                          {SUBJECT_ICONS[inq.subject] || "📝"}
                        </span>
                        {SUBJECT_LABELS[inq.subject] || inq.subject}
                      </span>
                    </td>

                    {/* استان */}
                    <td className="px-5 py-4">
                      <span className="text-sm text-gray-500">
                        {inq.country || "-"}
                      </span>
                    </td>

                    {/* تاریخ */}
                    <td className="px-5 py-4">
                      <span className="text-sm text-gray-500 whitespace-nowrap">
                        {formatDate(inq.created_date)}
                      </span>
                    </td>

                    {/* وضعیت */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${STATUS_COLORS[inq.status]}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT_COLORS[inq.status]}`}
                        ></span>
                        {STATUS_LABELS[inq.status]}
                      </span>
                    </td>

                    {/* عملیات */}
                    <td className="px-5 py-4 text-left">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenInquiry(inq);
                          }}
                          className="text-blue-600 hover:bg-blue-100 p-2 rounded-lg transition-colors"
                          title="مشاهده جزئیات"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (
                              window.confirm("آیا از حذف این پیام مطمئن هستید؟")
                            ) {
                              handleDelete(inq._id);
                            }
                          }}
                          className="text-red-500 hover:bg-red-100 p-2 rounded-lg transition-colors"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========== مودال جزئیات پیام ========== */}
      {selectedInquiry && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* ===== Modal Header ===== */}
            <div className="p-6 border-b border-gray-100 bg-gradient-to-l from-gray-50 to-white">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">
                      {SUBJECT_ICONS[selectedInquiry.subject] || "📝"}
                    </span>
                    <h2 className="text-xl font-extrabold text-gray-900">
                      {SUBJECT_LABELS[selectedInquiry.subject] ||
                        selectedInquiry.subject}
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${STATUS_COLORS[selectedInquiry.status]}`}
                    >
                      {STATUS_LABELS[selectedInquiry.status]}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5" />
                      {selectedInquiry.name}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatDateTime(selectedInquiry.created_date)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* ===== Modal Body ===== */}
            <div className="p-6 overflow-y-auto flex-1 space-y-5">
              {/* --- گرید اطلاعات تماس --- */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* ایمیل */}
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <span className="flex items-center gap-2 text-xs text-gray-500 font-bold mb-2">
                    <Mail className="w-3.5 h-3.5" />
                    آدرس ایمیل
                  </span>
                  {selectedInquiry.email ? (
                    <div className="flex items-center justify-between">
                      <span
                        className="text-sm text-gray-900 font-medium select-all"
                        dir="ltr"
                      >
                        {selectedInquiry.email}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => copyToClipboard(selectedInquiry.email)}
                          className="text-gray-400 hover:text-[#1F4788] p-1 rounded transition-colors"
                          title="کپی ایمیل"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={`mailto:${selectedInquiry.email}`}
                          className="text-gray-400 hover:text-[#1F4788] p-1 rounded transition-colors"
                          title="ارسال ایمیل مستقیم"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <MailX className="w-4 h-4 text-orange-400" />
                      <span className="text-sm text-orange-500 font-medium">
                        ایمیل ثبت نشده
                      </span>
                    </div>
                  )}
                </div>

                {/* تلفن */}
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <span className="flex items-center gap-2 text-xs text-gray-500 font-bold mb-2">
                    <Phone className="w-3.5 h-3.5" />
                    شماره تلفن
                  </span>
                  <div className="flex items-center justify-between">
                    <span
                      className="text-sm text-gray-900 font-medium select-all"
                      dir="ltr"
                    >
                      {selectedInquiry.phone || "-"}
                    </span>
                    {selectedInquiry.phone && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => copyToClipboard(selectedInquiry.phone)}
                          className="text-gray-400 hover:text-[#1F4788] p-1 rounded transition-colors"
                          title="کپی شماره"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={`tel:${selectedInquiry.phone}`}
                          className="text-gray-400 hover:text-green-600 p-1 rounded transition-colors"
                          title="تماس"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* شرکت */}
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <span className="flex items-center gap-2 text-xs text-gray-500 font-bold mb-2">
                    <Building2 className="w-3.5 h-3.5" />
                    شرکت / سازمان
                  </span>
                  <span className="text-sm text-gray-900 font-medium">
                    {selectedInquiry.company || "ذکر نشده"}
                  </span>
                </div>

                {/* استان */}
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <span className="flex items-center gap-2 text-xs text-gray-500 font-bold mb-2">
                    <MapPin className="w-3.5 h-3.5" />
                    استان / منطقه
                  </span>
                  <span className="text-sm text-gray-900 font-medium">
                    {selectedInquiry.country || "ذکر نشده"}
                  </span>
                </div>
              </div>

              {/* --- متن پیام --- */}
              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#1F4788]" />
                  متن پیام
                </h4>
                <div className="bg-white border border-gray-200 p-5 rounded-xl text-gray-700 leading-relaxed whitespace-pre-wrap shadow-sm text-sm">
                  {selectedInquiry.message}
                </div>
              </div>

              {/* --- تاریخچه پاسخ‌ها --- */}
              {selectedInquiry.replies &&
                selectedInquiry.replies.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <Send className="w-4 h-4 text-green-600" />
                      تاریخچه پاسخ‌ها ({selectedInquiry.replies.length})
                    </h4>
                    <div className="space-y-3">
                      {selectedInquiry.replies.map((reply, idx) => (
                        <div
                          key={idx}
                          className="bg-green-50 border border-green-100 p-4 rounded-xl"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-green-700">
                              پاسخ #{idx + 1}
                            </span>
                            <span className="text-xs text-green-600">
                              {formatDateTime(reply.sentAt)}
                            </span>
                          </div>
                          <p className="text-sm text-green-900 whitespace-pre-wrap leading-relaxed">
                            {reply.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* --- یادداشت ادمین --- */}
              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-amber-500" />
                  یادداشت داخلی ادمین
                  <span className="text-xs text-gray-400 font-normal">
                    (فقط مدیران می‌بینند)
                  </span>
                </h4>
                <div className="flex gap-2">
                  <textarea
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    placeholder="یادداشت داخلی بنویسید..."
                    className="w-full border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 text-sm resize-none"
                    rows="3"
                  />
                  <button
                    onClick={handleSaveNote}
                    disabled={isUpdating}
                    className="bg-amber-100 text-amber-700 hover:bg-amber-200 px-4 rounded-xl flex items-center justify-center transition-colors flex-shrink-0"
                    title="ذخیره یادداشت"
                  >
                    {isUpdating ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Save className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* --- دکمه باز کردن فرم پاسخ --- */}
              {!showReplyBox && (
                <button
                  onClick={() => setShowReplyBox(true)}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-[#1F4788]/5 hover:bg-[#1F4788]/10 text-[#1F4788] border-2 border-dashed border-[#1F4788]/30 rounded-xl font-bold text-sm transition-colors"
                >
                  <Send className="w-4 h-4" />
                  ارسال پاسخ ایمیلی
                </button>
              )}

              {/* --- فرم ارسال پاسخ ایمیلی --- */}
              {showReplyBox && (
                <div className="bg-blue-50 border border-blue-200 p-5 rounded-xl">
                  <h4 className="text-sm font-bold text-[#1F4788] mb-1 flex items-center gap-2">
                    <Send className="w-4 h-4" />
                    ارسال پاسخ ایمیلی
                  </h4>

                  {selectedInquiry.email ? (
                    <p className="text-xs text-blue-600 mb-4">
                      پاسخ به آدرس{" "}
                      <strong dir="ltr" className="font-mono">
                        {selectedInquiry.email}
                      </strong>{" "}
                      ایمیل خواهد شد
                    </p>
                  ) : (
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-4 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-orange-700 font-medium">
                        این کاربر ایمیل ثبت نکرده است. پاسخ فقط در سیستم ذخیره
                        می‌شود و ایمیلی ارسال نخواهد شد.
                      </p>
                    </div>
                  )}

                  <textarea
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    placeholder="متن پاسخ خود را بنویسید..."
                    className="w-full border border-blue-200 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-[#1F4788]/30 focus:border-[#1F4788] text-sm resize-none leading-relaxed"
                    rows="5"
                  />

                  <div className="flex items-center justify-between mt-4">
                    <span className="text-xs text-gray-400">
                      {replyMessage.length} کاراکتر
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setShowReplyBox(false);
                          setReplyMessage("");
                        }}
                        className="px-4 py-2 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                      >
                        انصراف
                      </button>
                      <button
                        onClick={handleSendReply}
                        disabled={isSendingReply || !replyMessage.trim()}
                        className="flex items-center gap-2 px-5 py-2 text-sm font-bold text-white bg-[#1F4788] hover:bg-[#163560] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-colors"
                      >
                        {isSendingReply ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            در حال ارسال...
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            ارسال پاسخ
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ===== Modal Footer ===== */}
            <div className="p-5 border-t border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* دکمه‌های تغییر وضعیت */}
              <div className="flex items-center gap-2 flex-wrap flex-1">
                {selectedInquiry.status !== "read" && (
                  <button
                    onClick={() =>
                      handleStatusChange(selectedInquiry._id, "read")
                    }
                    disabled={isUpdating}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-colors disabled:opacity-50"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    خوانده‌شده
                  </button>
                )}
                {selectedInquiry.status !== "replied" && (
                  <button
                    onClick={() =>
                      handleStatusChange(selectedInquiry._id, "replied")
                    }
                    disabled={isUpdating}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-green-700 bg-green-50 hover:bg-green-100 border border-green-200 rounded-xl transition-colors disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    پاسخ‌داده‌شده
                  </button>
                )}
                {selectedInquiry.status !== "archived" && (
                  <button
                    onClick={() =>
                      handleStatusChange(selectedInquiry._id, "archived")
                    }
                    disabled={isUpdating}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 border border-gray-200 rounded-xl transition-colors disabled:opacity-50"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    آرشیو
                  </button>
                )}
              </div>

              {/* دکمه حذف */}
              <button
                onClick={() => {
                  if (
                    window.confirm(
                      "آیا از حذف این پیام مطمئن هستید؟ این عمل غیرقابل بازگشت است.",
                    )
                  ) {
                    handleDelete(selectedInquiry._id);
                  }
                }}
                className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                حذف پیام
              </button>

              {/* دکمه بستن */}
              <button
                onClick={closeModal}
                className="flex items-center justify-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-gray-500 hover:bg-gray-600 rounded-xl transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                بستن
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========== صفحه‌بندی ========== */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="flex items-center gap-1 px-4 py-2 text-sm font-bold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
            قبلی
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((page) => {
                if (totalPages <= 7) return true;
                if (page === 1 || page === totalPages) return true;
                if (Math.abs(page - currentPage) <= 1) return true;
                return false;
              })
              .map((page, index, arr) => (
                <React.Fragment key={page}>
                  {index > 0 && arr[index - 1] !== page - 1 && (
                    <span className="px-2 text-gray-400 text-sm">...</span>
                  )}
                  <button
                    onClick={() => setCurrentPage(page)}
                    className={`w-10 h-10 text-sm font-bold rounded-xl transition-colors ${
                      currentPage === page
                        ? "bg-[#1F4788] text-white shadow-lg"
                        : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    {page}
                  </button>
                </React.Fragment>
              ))}
          </div>

          <button
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            className="flex items-center gap-1 px-4 py-2 text-sm font-bold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            بعدی
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      )}

      {totalPages > 1 && (
        <p className="text-center text-xs text-gray-400 mt-3">
          صفحه {currentPage} از {totalPages} — مجموع {stats.total} پیام
        </p>
      )}
    </div>
  );
}
