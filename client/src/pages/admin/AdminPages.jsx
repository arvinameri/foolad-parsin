import React, { useState, useEffect } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { toast } from "sonner";
import client from "../../api/axios"; // کلاینت مرکزی
import {
  Plus,
  MoreVertical,
  Pencil,
  Trash2,
  Loader2,
  FileText,
  Search,
  CheckCircle,
  XCircle,
  Globe,
} from "lucide-react";

// استیت اولیه فرم
const emptyPage = {
  title: "",
  title_fa: "",
  title_ar: "",
  slug: "",
  content: "",
  content_fa: "",
  content_ar: "",
  page_type: "standard",
  status: "draft",
  meta_title: "",
  meta_description: "",
  meta_keywords: "",
};

export default function AdminPages() {
  const [pages, setPages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPage, setEditingPage] = useState(null);
  const [formData, setFormData] = useState(emptyPage);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("content"); // content | translations | seo
  const [openDropdownId, setOpenDropdownId] = useState(null); // برای منوی سه نقطه

  // دریافت صفحات هنگام لود
  useEffect(() => {
    fetchPages();
  }, []);

  // بستن دراپ‌داون هنگام کلیک بیرون
  useEffect(() => {
    const handleClickOutside = () => setOpenDropdownId(null);
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  const fetchPages = async () => {
    try {
      setIsLoading(true);
      const response = await client.get("/pages"); // روت باید در بک‌اند ساخته شود
      setPages(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching pages:", error);
      toast.error("خطا در دریافت صفحات");
      setPages([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = (page = null) => {
    if (page) {
      setEditingPage(page);
      setFormData({ ...emptyPage, ...page });
    } else {
      setEditingPage(null);
      setFormData(emptyPage);
    }
    setActiveTab("content");
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingPage(null);
    setFormData(emptyPage);
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const generateSlug = () => {
    if (!formData.title) return;
    const slug = formData.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    handleChange("slug", slug);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title) {
      toast.error("عنوان صفحه (انگلیسی) الزامی است");
      return;
    }

    // اگر اسلاگ خالی بود، از تایتل بساز
    const submissionData = {
      ...formData,
      slug:
        formData.slug ||
        formData.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    };

    try {
      setIsSubmitting(true);

      if (editingPage) {
        await client.put(`/pages/${editingPage._id}`, submissionData);
        toast.success("صفحه با موفقیت ویرایش شد");
      } else {
        await client.post("/pages", submissionData);
        toast.success("صفحه جدید ایجاد شد");
      }

      handleCloseDialog();
      fetchPages();
    } catch (error) {
      console.error("Submit error:", error);
      toast.error(error.response?.data?.message || "عملیات با خطا مواجه شد");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("آیا از حذف این صفحه اطمینان دارید؟")) return;

    try {
      await client.delete(`/pages/${id}`);
      toast.success("صفحه حذف شد");
      fetchPages();
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("خطا در حذف صفحه");
    }
  };

  // فیلتر کردن لیست
  const filteredPages = pages.filter(
    (page) =>
      page.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      page.slug.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const statusColors = {
    published: "bg-green-100 text-green-700 border-green-200",
    draft: "bg-yellow-100 text-yellow-700 border-yellow-200",
    archived: "bg-gray-100 text-gray-700 border-gray-200",
  };

  return (
    <AdminLayout title="مدیریت صفحات (CMS)">
      <div className="bg-white rounded-lg shadow-md border border-gray-200">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-center p-6 border-b border-gray-200 gap-4">
          <div className="relative w-full sm:w-64">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="جستجو در صفحات..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>
          <button
            onClick={() => handleOpenDialog()}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus size={18} /> افزودن صفحه
          </button>
        </div>

        {/* List */}
        <div className="p-0">
          {isLoading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="animate-spin text-blue-600 w-8 h-8" />
            </div>
          ) : filteredPages.length === 0 ? (
            <div className="text-center p-12 text-gray-500 bg-gray-50">
              <FileText className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p>هیچ صفحه‌ای یافت نشد.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-sm font-semibold text-gray-600">
                      عنوان
                    </th>
                    <th className="px-6 py-3 text-sm font-semibold text-gray-600">
                      آدرس (Slug)
                    </th>
                    <th className="px-6 py-3 text-sm font-semibold text-gray-600">
                      نوع صفحه
                    </th>
                    <th className="px-6 py-3 text-sm font-semibold text-gray-600">
                      وضعیت
                    </th>
                    <th className="px-6 py-3 text-sm font-semibold text-gray-600 text-right">
                      عملیات
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredPages.map((page) => (
                    <tr
                      key={page._id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {page.title}
                        {page.title_fa && (
                          <span className="block text-xs text-gray-500 mt-0.5">
                            {page.title_fa}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-sm font-mono">
                        /{page.slug}
                      </td>
                      <td className="px-6 py-4 capitalize text-gray-700">
                        {page.page_type}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColors[page.status] || "bg-gray-100"}`}
                        >
                          {page.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="relative inline-block text-left">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenDropdownId(
                                openDropdownId === page._id ? null : page._id,
                              );
                            }}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                          >
                            <MoreVertical className="w-4 h-4 text-gray-500" />
                          </button>

                          {/* Custom Dropdown */}
                          {openDropdownId === page._id && (
                            <div className="absolute right-0 mt-2 w-32 bg-white rounded-lg shadow-lg border border-gray-100 z-10 animate-in fade-in zoom-in duration-100 origin-top-right">
                              <button
                                onClick={() => handleOpenDialog(page)}
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 first:rounded-t-lg"
                              >
                                <Pencil className="w-3 h-3" /> ویرایش
                              </button>
                              <button
                                onClick={() => handleDelete(page._id)}
                                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 last:rounded-b-lg"
                              >
                                <Trash2 className="w-3 h-3" /> حذف
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl my-8 flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">
                {editingPage ? "ویرایش صفحه" : "افزودن صفحه جدید"}
              </h2>
              <button
                onClick={handleCloseDialog}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-gray-200 px-6">
              {[
                { id: "content", label: "محتوای اصلی", icon: FileText },
                {
                  id: "translations",
                  label: "ترجمه‌ها (فارسی/عربی)",
                  icon: Globe,
                },
                { id: "seo", label: "تنظیمات SEO", icon: Search },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Modal Body (Scrollable) */}
            <form
              onSubmit={handleSubmit}
              className="p-6 overflow-y-auto flex-1"
            >
              {/* Tab: Content */}
              {activeTab === "content" && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        عنوان صفحه (انگلیسی){" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={formData.title}
                          onChange={(e) =>
                            handleChange("title", e.target.value)
                          }
                          className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="e.g. About Us"
                          required
                        />
                        <button
                          type="button"
                          onClick={generateSlug}
                          className="px-3 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 text-sm"
                          title="تولید خودکار اسلاگ"
                        >
                          Auto Slug
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        URL Slug
                      </label>
                      <input
                        type="text"
                        value={formData.slug}
                        onChange={(e) => handleChange("slug", e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                        placeholder="about-us"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        نوع صفحه
                      </label>
                      <select
                        value={formData.page_type}
                        onChange={(e) =>
                          handleChange("page_type", e.target.value)
                        }
                        className="w-full px-3 py-2 border rounded-lg bg-white outline-none"
                      >
                        <option value="standard">Standard Page</option>
                        <option value="landing">Landing Page</option>
                        <option value="legal">Legal / Policy</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      محتوا (انگلیسی)
                    </label>
                    <textarea
                      value={formData.content}
                      onChange={(e) => handleChange("content", e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none min-h-[200px] font-mono text-sm"
                      placeholder="<h1>Title</h1><p>Content...</p>"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      پشتیبانی از تگ‌های HTML
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      وضعیت انتشار
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => handleChange("status", e.target.value)}
                      className="w-full md:w-1/3 px-3 py-2 border rounded-lg bg-white outline-none"
                    >
                      <option value="draft">پیش‌نویس (Draft)</option>
                      <option value="published">منتشر شده (Published)</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Tab: Translations */}
              {activeTab === "translations" && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  {/* Persian */}
                  <div className="border border-blue-100 bg-blue-50/50 p-4 rounded-xl">
                    <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                      <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                      بخش فارسی
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          عنوان فارسی
                        </label>
                        <input
                          type="text"
                          value={formData.title_fa}
                          onChange={(e) =>
                            handleChange("title_fa", e.target.value)
                          }
                          className="w-full px-3 py-2 border rounded-lg text-right outline-none focus:border-blue-500"
                          placeholder="درباره ما"
                          dir="rtl"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          محتوای فارسی
                        </label>
                        <textarea
                          value={formData.content_fa}
                          onChange={(e) =>
                            handleChange("content_fa", e.target.value)
                          }
                          className="w-full px-3 py-2 border rounded-lg text-right min-h-[120px] outline-none focus:border-blue-500"
                          placeholder="متن صفحه..."
                          dir="rtl"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Arabic */}
                  <div className="border border-green-100 bg-green-50/50 p-4 rounded-xl">
                    <h3 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-600 rounded-full"></span>
                      بخش عربی
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          عنوان عربی
                        </label>
                        <input
                          type="text"
                          value={formData.title_ar}
                          onChange={(e) =>
                            handleChange("title_ar", e.target.value)
                          }
                          className="w-full px-3 py-2 border rounded-lg text-right outline-none focus:border-green-500"
                          placeholder="معلومات عنا"
                          dir="rtl"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          محتوای عربی
                        </label>
                        <textarea
                          value={formData.content_ar}
                          onChange={(e) =>
                            handleChange("content_ar", e.target.value)
                          }
                          className="w-full px-3 py-2 border rounded-lg text-right min-h-[120px] outline-none focus:border-green-500"
                          placeholder="نص الصفحة..."
                          dir="rtl"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: SEO */}
              {activeTab === "seo" && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg text-sm text-yellow-800 mb-4">
                    تنظیمات سئو به موتورهای جستجو کمک می‌کند صفحه شما را بهتر
                    پیدا کنند.
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Meta Title
                    </label>
                    <input
                      type="text"
                      value={formData.meta_title}
                      onChange={(e) =>
                        handleChange("meta_title", e.target.value)
                      }
                      className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Page Title | Brand Name"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {formData.meta_title.length}/60 کاراکتر
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Meta Description
                    </label>
                    <textarea
                      value={formData.meta_description}
                      onChange={(e) =>
                        handleChange("meta_description", e.target.value)
                      }
                      className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px]"
                      placeholder="توضیحات کوتاه برای نمایش در نتایج گوگل..."
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {formData.meta_description.length}/160 کاراکتر
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Keywords (کلمات کلیدی)
                    </label>
                    <input
                      type="text"
                      value={formData.meta_keywords}
                      onChange={(e) =>
                        handleChange("meta_keywords", e.target.value)
                      }
                      className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="steel, coil, export, foolad"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      کلمات را با ویرگول (,) جدا کنید.
                    </p>
                  </div>
                </div>
              )}
            </form>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3 bg-gray-50 rounded-b-xl">
              <button
                onClick={handleCloseDialog}
                className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
              >
                انصراف
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSubmitting
                  ? "در حال ذخیره..."
                  : editingPage
                    ? "بروزرسانی صفحه"
                    : "ایجاد صفحه"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
