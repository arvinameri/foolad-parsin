import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import client from "../../api/axios";
import {
  FileText,
  Plus,
  Search,
  Edit,
  Trash2,
  XCircle,
  Loader2,
  Image as ImageIcon,
  Globe,
  Eye,
  Calendar,
  Clock,
  TrendingUp,
  Filter,
} from "lucide-react";

export default function AdminBlog() {
  // ─── State ─────────────────────────────────────────────
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingPostId, setEditingPostId] = useState(null);
  const [activeTab, setActiveTab] = useState("en");

  const initialFormState = {
    title: "",
    content: "",
    excerpt: "",
    title_fa: "",
    content_fa: "",
    excerpt_fa: "",
    title_ar: "",
    content_ar: "",
    excerpt_ar: "",
    category: "news",
    status: "draft",
    read_time_minutes: 5,
    tags: "",
    meta_title: "",
    meta_description: "",
    image: null,
    imagePreview: null,
  };

  const [formData, setFormData] = useState(initialFormState);
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // ─── Constants ─────────────────────────────────────────
  const categories = [
    { value: "all", label: "همه دسته‌ها" },
    { value: "news", label: "اخبار" },
    { value: "industry", label: "صنعت فولاد" },
    { value: "company", label: "اخبار شرکت" },
    { value: "technical", label: "مقالات فنی" },
    { value: "market", label: "روند بازار" },
  ];

  const statuses = [
    { value: "all", label: "همه وضعیت‌ها" },
    { value: "draft", label: "پیش‌نویس" },
    { value: "published", label: "منتشر شده" },
    { value: "archived", label: "آرشیو" },
  ];

  // ─── Effects ───────────────────────────────────────────
  useEffect(() => {
    fetchPosts();
  }, []);

  // ─── API Functions ─────────────────────────────────────
  const fetchPosts = async () => {
    try {
      setIsLoading(true);
      const response = await client.get("/blog", {
        params: {
          limit: 100,
          status: "all", // ✅ اضافه شد: همه مقالات (draft + published)
        },
      });
      setPosts(response.data.posts || []);
    } catch (error) {
      console.error("Error fetching posts:", error);
      toast.error("خطا در بارگذاری مقالات");
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Modal Handlers ────────────────────────────────────
  const handleOpenModal = (post = null) => {
    if (post) {
      setIsEditMode(true);
      setEditingPostId(post._id);
      setFormData({
        title: post.title || "",
        content: post.content || "",
        excerpt: post.excerpt || "",
        title_fa: post.title_fa || "",
        content_fa: post.content_fa || "",
        excerpt_fa: post.excerpt_fa || "",
        title_ar: post.title_ar || "",
        content_ar: post.content_ar || "",
        excerpt_ar: post.excerpt_ar || "",
        category: post.category || "news",
        status: post.status || "draft",
        read_time_minutes: post.read_time_minutes || 5,
        tags: post.tags?.join(", ") || "",
        meta_title: post.meta_title || "",
        meta_description: post.meta_description || "",
        image: null,
        imagePreview: post.featured_image
          ? `${API_URL}/${post.featured_image}`
          : null,
      });
    } else {
      setIsEditMode(false);
      setEditingPostId(null);
      setFormData(initialFormState);
    }
    setIsModalOpen(true);
    setActiveTab("en");
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData(initialFormState);
  };

  // ─── Form Handlers ─────────────────────────────────────
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("حجم تصویر نباید بیشتر از 5MB باشد");
        return;
      }
      setFormData((prev) => ({
        ...prev,
        image: file,
        imagePreview: URL.createObjectURL(file),
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ────────────────── اعتبارسنجی فرانت‌اند ──────────────────
    if (!formData.title || !formData.title.trim()) {
      toast.error("عنوان انگلیسی الزامی است");
      setActiveTab("en");
      return;
    }

    if (!formData.content || !formData.content.trim()) {
      toast.error("محتوای انگلیسی الزامی است");
      setActiveTab("en");
      return;
    }

    try {
      setIsSubmitting(true);

      // ────────────────── ساخت FormData ──────────────────
      const data = new FormData();

      // ✅ فیلدهای متنی — همیشه ارسال بشن (حتی خالی)
      const textFields = [
        "title",
        "content",
        "excerpt",
        "title_fa",
        "content_fa",
        "excerpt_fa",
        "title_ar",
        "content_ar",
        "excerpt_ar",
        "category",
        "status",
        "meta_title",
        "meta_description",
      ];

      textFields.forEach((key) => {
        // مقدار null/undefined → رشته خالی ارسال بشه
        data.append(key, formData[key] ?? "");
      });

      // ✅ read_time_minutes → حتماً عدد
      data.append(
        "read_time_minutes",
        parseInt(formData.read_time_minutes, 10) || 5,
      );

      // ✅ tags → آرایه JSON
      if (formData.tags && formData.tags.trim()) {
        const tagsArray = formData.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);
        data.append("tags", JSON.stringify(tagsArray));
      } else {
        data.append("tags", JSON.stringify([]));
      }

      // ✅ تصویر — فقط اگه فایل واقعی باشه
      if (formData.image instanceof File) {
        data.append("image", formData.image);
      }

      // ────────────────── ارسال درخواست ──────────────────
      // ❌ هیچ Content-Type دستی نذار!
      // Axios + FormData = خودکار multipart/form-data + boundary

      if (isEditMode) {
        await client.put(`/blog/${editingPostId}`, data);
        toast.success("مقاله با موفقیت ویرایش شد");
      } else {
        await client.post("/blog", data);
        toast.success("مقاله جدید با موفقیت ایجاد شد");
      }

      handleCloseModal();
      fetchPosts();
    } catch (error) {
      console.error("Submit error:", error);

      // ✅ نمایش پیام خطای دقیق از سرور
      const serverMsg =
        error.response?.data?.error ||
        error.response?.data?.message ||
        "خطا در ذخیره مقاله";
      toast.error(serverMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("آیا از حذف این مقاله مطمئن هستید؟")) return;
    try {
      await client.delete(`/blog/${id}`);
      toast.success("مقاله با موفقیت حذف شد");
      setPosts(posts.filter((p) => p._id !== id));
    } catch (error) {
      toast.error("خطا در حذف مقاله");
    }
  };

  // ─── Computed Values ───────────────────────────────────
  const filteredPosts = posts.filter((post) => {
    const matchSearch =
      post.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.title_fa?.includes(searchQuery) ||
      post.content?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory =
      filterCategory === "all" || post.category === filterCategory;
    const matchStatus = filterStatus === "all" || post.status === filterStatus;
    return matchSearch && matchCategory && matchStatus;
  });

  const stats = {
    total: posts.length,
    published: posts.filter((p) => p.status === "published").length,
    draft: posts.filter((p) => p.status === "draft").length,
    views: posts.reduce((sum, p) => sum + (p.views || 0), 0),
  };

  const getCategoryLabel = (value) =>
    categories.find((c) => c.value === value)?.label || value;

  const getStatusLabel = (value) =>
    statuses.find((s) => s.value === value)?.label || value;

  const getStatusClasses = (status) => {
    switch (status) {
      case "published":
        return "bg-green-50 text-green-700 border-green-200";
      case "draft":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case "archived":
        return "bg-gray-50 text-gray-600 border-gray-200";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  // ─── Render ────────────────────────────────────────────
  return (
    <div className="space-y-6" style={{ fontFamily: "Vazirmatn, sans-serif" }}>
      {/* ───────── Header ───────── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <div className="w-2 h-8 bg-gradient-to-b from-[#1F4788] to-[#00A9CE] rounded-full" />
            مدیریت وبلاگ
          </h1>
          <p className="text-slate-500 mt-2 mr-5">
            مدیریت اخبار و مقالات چندزبانه سایت
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-gradient-to-r from-[#1F4788] to-[#163466] hover:shadow-xl text-white px-6 py-3 rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-blue-900/30 font-bold"
        >
          <Plus className="w-5 h-5" />
          افزودن مقاله جدید
        </button>
      </div>

      {/* ───────── Stats Cards ───────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "کل مقالات",
            value: stats.total,
            icon: FileText,
            bg: "bg-blue-50",
            iconColor: "text-blue-600",
          },
          {
            label: "منتشر شده",
            value: stats.published,
            icon: Globe,
            bg: "bg-green-50",
            iconColor: "text-green-600",
          },
          {
            label: "پیش‌نویس",
            value: stats.draft,
            icon: Edit,
            bg: "bg-yellow-50",
            iconColor: "text-yellow-600",
          },
          {
            label: "کل بازدیدها",
            value: stats.views.toLocaleString("fa-IR"),
            icon: TrendingUp,
            bg: "bg-cyan-50",
            iconColor: "text-cyan-600",
          },
        ].map((stat, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-sm font-medium mb-1">
                  {stat.label}
                </p>
                <p className="text-2xl font-bold text-slate-800">
                  {stat.value}
                </p>
              </div>
              <div
                className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center`}
              >
                <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ───────── Filters & Search ───────── */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="جستجو در مقالات..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788] transition-all"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788] transition-all appearance-none bg-white"
            >
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788] transition-all appearance-none bg-white"
            >
              {statuses.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ───────── Table ───────── */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="p-4 text-right text-sm font-bold text-slate-600">
                  تصویر
                </th>
                <th className="p-4 text-right text-sm font-bold text-slate-600">
                  عنوان
                </th>
                <th className="p-4 text-right text-sm font-bold text-slate-600">
                  دسته‌بندی
                </th>
                <th className="p-4 text-right text-sm font-bold text-slate-600">
                  وضعیت
                </th>
                <th className="p-4 text-right text-sm font-bold text-slate-600">
                  بازدید
                </th>
                <th className="p-4 text-right text-sm font-bold text-slate-600">
                  تاریخ
                </th>
                <th className="p-4 text-center text-sm font-bold text-slate-600">
                  عملیات
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="text-center p-12">
                    <Loader2 className="w-10 h-10 animate-spin mx-auto text-[#1F4788]" />
                    <p className="text-slate-500 mt-3 font-medium">
                      در حال بارگذاری...
                    </p>
                  </td>
                </tr>
              ) : filteredPosts.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center p-12">
                    <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 font-medium">
                      مقاله‌ای یافت نشد
                    </p>
                  </td>
                </tr>
              ) : (
                filteredPosts.map((post) => (
                  <tr
                    key={post._id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    {/* Image */}
                    <td className="p-4">
                      <div className="w-16 h-16 rounded-xl bg-slate-100 overflow-hidden border border-slate-200 flex items-center justify-center">
                        {post.featured_image ? (
                          <img
                            src={`${API_URL}/${post.featured_image}`}
                            alt={post.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <FileText className="w-8 h-8 text-slate-400" />
                        )}
                      </div>
                    </td>

                    {/* Title */}
                    <td className="p-4">
                      <p className="font-bold text-slate-800 mb-1 line-clamp-1">
                        {post.title}
                      </p>
                      {post.title_fa && (
                        <p className="text-xs text-slate-500 line-clamp-1">
                          {post.title_fa}
                        </p>
                      )}
                    </td>

                    {/* Category */}
                    <td className="p-4">
                      <span className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold border border-blue-100">
                        {getCategoryLabel(post.category)}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="p-4">
                      <span
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${getStatusClasses(post.status)}`}
                      >
                        {getStatusLabel(post.status)}
                      </span>
                    </td>

                    {/* Views */}
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-slate-600 font-medium">
                        <Eye className="w-4 h-4" />
                        {(post.views || 0).toLocaleString("fa-IR")}
                      </div>
                    </td>

                    {/* Date */}
                    <td className="p-4 text-sm text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4" />
                        {new Date(post.published_date).toLocaleDateString(
                          "fa-IR",
                        )}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="p-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleOpenModal(post)}
                          className="p-2.5 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors border border-transparent hover:border-blue-200"
                          title="ویرایش"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(post._id)}
                          className="p-2.5 hover:bg-red-50 text-red-600 rounded-lg transition-colors border border-transparent hover:border-red-200"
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

      {/* ───────── Modal ───────── */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            {/* ── Modal Header ── */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-slate-50 to-white">
              <div>
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                  <div className="w-1.5 h-6 bg-[#1F4788] rounded-full" />
                  {isEditMode ? "ویرایش مقاله" : "افزودن مقاله جدید"}
                </h2>
                <p className="text-slate-500 text-sm mt-1 mr-6">
                  {isEditMode
                    ? "تغییرات خود را اعمال کنید"
                    : "مقاله جدید خود را ایجاد کنید"}
                </p>
              </div>
              <button
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-lg transition-all"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            {/* ── Modal Body ── */}
            <div className="p-6 overflow-y-auto flex-1">
              <form id="blogForm" onSubmit={handleSubmit} className="space-y-6">
                {/* ── Image & Settings Row ── */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Image Upload */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-3">
                      تصویر شاخص
                    </label>
                    <div className="border-2 border-dashed border-slate-200 rounded-xl hover:border-[#1F4788] transition-colors relative group">
                      {formData.imagePreview ? (
                        <div className="relative">
                          <img
                            src={formData.imagePreview}
                            alt="Preview"
                            className="w-full h-48 object-cover rounded-xl"
                          />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                            <span className="text-white text-sm font-medium">
                              تغییر تصویر
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="py-12 text-center">
                          <ImageIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                          <span className="text-sm text-slate-500 font-medium">
                            کلیک کنید یا تصویر را بکشید
                          </span>
                          <p className="text-xs text-slate-400 mt-1">
                            حداکثر 5MB
                          </p>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Settings */}
                  <div className="md:col-span-2 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">
                          دسته‌بندی
                        </label>
                        <select
                          value={formData.category}
                          onChange={(e) =>
                            handleInputChange("category", e.target.value)
                          }
                          className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788] font-medium"
                        >
                          {categories.slice(1).map((cat) => (
                            <option key={cat.value} value={cat.value}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">
                          وضعیت انتشار
                        </label>
                        <select
                          value={formData.status}
                          onChange={(e) =>
                            handleInputChange("status", e.target.value)
                          }
                          className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788] font-medium"
                        >
                          {statuses.slice(1).map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        زمان مطالعه (دقیقه)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={formData.read_time_minutes}
                        onChange={(e) =>
                          handleInputChange("read_time_minutes", e.target.value)
                        }
                        className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788]"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        برچسب‌ها (با کاما جدا کنید)
                      </label>
                      <input
                        type="text"
                        value={formData.tags}
                        onChange={(e) =>
                          handleInputChange("tags", e.target.value)
                        }
                        placeholder="فولاد, صنعت, بازار"
                        className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788]"
                      />
                    </div>
                  </div>
                </div>

                <hr className="border-slate-200" />

                {/* ── Language Tabs ── */}
                <div>
                  <div className="flex border-b border-slate-200 mb-6">
                    {[
                      { id: "en", label: "English" },
                      { id: "fa", label: "فارسی" },
                      { id: "ar", label: "العربية" },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-6 py-3 font-bold text-sm transition-all border-b-2 ${
                          activeTab === tab.id
                            ? "border-[#1F4788] text-[#1F4788] bg-blue-50/50"
                            : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <Globe className="w-4 h-4" />
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* ── English Tab ── */}
                  <div
                    className={
                      activeTab === "en" ? "block space-y-4" : "hidden"
                    }
                  >
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        Title (English) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) =>
                          handleInputChange("title", e.target.value)
                        }
                        className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788]"
                        placeholder="Global Steel Market Trends 2024"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        Content (English)
                      </label>
                      <textarea
                        rows="8"
                        value={formData.content}
                        onChange={(e) =>
                          handleInputChange("content", e.target.value)
                        }
                        className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788]"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        Excerpt (English)
                      </label>
                      <textarea
                        rows="3"
                        value={formData.excerpt}
                        onChange={(e) =>
                          handleInputChange("excerpt", e.target.value)
                        }
                        className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788]"
                        maxLength="300"
                      />
                      <p className="text-xs text-slate-400 mt-1">
                        {formData.excerpt.length}/300
                      </p>
                    </div>
                  </div>

                  {/* Persian */}
                  <div
                    className={
                      activeTab === "fa" ? "block space-y-4" : "hidden"
                    }
                  >
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        عنوان (فارسی)
                      </label>
                      <input
                        type="text"
                        value={formData.title_fa}
                        onChange={(e) =>
                          handleInputChange("title_fa", e.target.value)
                        }
                        className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788]"
                        dir="rtl"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        محتوا (فارسی)
                      </label>
                      <textarea
                        rows="8"
                        value={formData.content_fa}
                        onChange={(e) =>
                          handleInputChange("content_fa", e.target.value)
                        }
                        className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788]"
                        dir="rtl"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        خلاصه (فارسی)
                      </label>
                      <textarea
                        rows="3"
                        value={formData.excerpt_fa}
                        onChange={(e) =>
                          handleInputChange("excerpt_fa", e.target.value)
                        }
                        className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788]"
                        dir="rtl"
                        maxLength="300"
                      />
                      <p className="text-xs text-slate-400 mt-1">
                        {formData.excerpt_fa.length}/۳۰۰
                      </p>
                    </div>
                  </div>

                  {/* Arabic */}
                  <div
                    className={
                      activeTab === "ar" ? "block space-y-4" : "hidden"
                    }
                  >
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        العنوان
                      </label>
                      <input
                        type="text"
                        value={formData.title_ar}
                        onChange={(e) =>
                          handleInputChange("title_ar", e.target.value)
                        }
                        className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788]"
                        dir="rtl"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        المحتوى
                      </label>
                      <textarea
                        rows="8"
                        value={formData.content_ar}
                        onChange={(e) =>
                          handleInputChange("content_ar", e.target.value)
                        }
                        className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788]"
                        dir="rtl"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        الملخص
                      </label>
                      <textarea
                        rows="3"
                        value={formData.excerpt_ar}
                        onChange={(e) =>
                          handleInputChange("excerpt_ar", e.target.value)
                        }
                        className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788]"
                        dir="rtl"
                        maxLength="300"
                      />
                      <p className="text-xs text-slate-400 mt-1">
                        {formData.excerpt_ar.length}/٣٠٠
                      </p>
                    </div>
                  </div>
                </div>

                <hr className="border-slate-200" />

                {/* SEO */}
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-slate-800">
                    تنظیمات SEO
                  </h3>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Meta Title
                    </label>
                    <input
                      type="text"
                      value={formData.meta_title}
                      onChange={(e) =>
                        handleInputChange("meta_title", e.target.value)
                      }
                      className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788]"
                      maxLength="60"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Meta Description
                    </label>
                    <textarea
                      rows="2"
                      value={formData.meta_description}
                      onChange={(e) =>
                        handleInputChange("meta_description", e.target.value)
                      }
                      className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1F4788]"
                      maxLength="160"
                    />
                  </div>
                </div>
              </form>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCloseModal}
                className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-white font-bold"
              >
                انصراف
              </button>

              <button
                type="submit"
                form="blogForm"
                disabled={isSubmitting}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#1F4788] to-[#163466] text-white font-bold flex items-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    در حال ذخیره...
                  </>
                ) : isEditMode ? (
                  "ذخیره تغییرات"
                ) : (
                  "ایجاد مقاله"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
