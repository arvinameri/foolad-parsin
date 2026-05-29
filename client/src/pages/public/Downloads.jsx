import React, { useState, useEffect } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { getResources } from "../../api/resources";
import {
  Search,
  Download,
  FileText,
  Filter,
  Award,
  BookOpen,
  Briefcase,
  BarChart,
  Loader2,
  AlertCircle,
} from "lucide-react";

// دسته‌بندی‌ها (این لیست ثابت می‌ماند چون برای فیلترینگ است)
const resourceCategories = [
  { id: "all", name: "All Resources", icon: Filter },
  { id: "datasheets", name: "Product Datasheets", icon: FileText },
  { id: "certificates", name: "Certifications", icon: Award },
  { id: "brochures", name: "Company Brochures", icon: BookOpen },
  { id: "case-studies", name: "Case Studies", icon: Briefcase },
  { id: "price-lists", name: "Price Lists", icon: BarChart },
];

export default function Downloads() {
  const { t, isRTL, language } = useLanguage();

  // State Management
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLanguage, setSelectedLanguage] = useState("all");

  // آدرس پایه برای دانلود فایل‌ها
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // Fetch Data from API
  useEffect(() => {
    const fetchResources = async () => {
      setLoading(true);
      try {
        // درخواست به API برای گرفتن لیست فایل‌ها
        // اگر دسته‌بندی خاصی انتخاب شده باشد، به API پاس داده می‌شود
        const type = selectedCategory !== "all" ? selectedCategory : null;
        const data = await getResources(type);

        // هندل کردن انواع خروجی احتمالی از API
        if (Array.isArray(data)) {
          setResources(data);
        } else if (data && data.data && Array.isArray(data.data)) {
          setResources(data.data);
        } else {
          setResources([]);
        }
      } catch (error) {
        console.error("Failed to load resources:", error);
        setResources([]);
      } finally {
        setLoading(false);
      }
    };

    fetchResources();
  }, [selectedCategory]);

  // Client-side Filtering (Search & Language)
  const filteredResources = resources.filter((resource) => {
    const matchesSearch =
      !searchQuery ||
      resource.title?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesLanguage =
      selectedLanguage === "all" || resource.language === selectedLanguage;

    // نکته: فیلتر دسته‌بندی سمت سرور انجام می‌شود (در useEffect)،
    // اما محض اطمینان اگر دیتا کش شده بود، اینجا هم چک می‌کنیم
    const matchesCategory =
      selectedCategory === "all" || resource.category === selectedCategory;

    return matchesSearch && matchesLanguage && matchesCategory;
  });

  // Helper: دریافت رنگ بر اساس دسته‌بندی
  const getCategoryColor = (category) => {
    const colors = {
      datasheets: "bg-blue-100 text-blue-700",
      certificates: "bg-green-100 text-green-700",
      brochures: "bg-purple-100 text-purple-700",
      "case-studies": "bg-orange-100 text-orange-700",
      "price-lists": "bg-cyan-100 text-cyan-700",
    };
    return colors[category] || "bg-slate-100 text-slate-700";
  };

  // Helper: دریافت آیکون بر اساس دسته‌بندی
  const getIcon = (categoryId) => {
    const category = resourceCategories.find((c) => c.id === categoryId);
    return category ? category.icon : FileText;
  };

  // Helper: فرمت تاریخ
  const formatDate = (dateString) => {
    if (!dateString) return "2024";
    return new Date(dateString).toLocaleDateString(
      language === "fa" ? "fa-IR" : "en-US",
      { year: "numeric", month: "short" },
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 animate-in fade-in duration-500">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-[#1F4788] to-[#2E5FA0] py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div
            className={`text-center ${isRTL ? "text-right md:text-center" : ""}`}
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              {t("downloads") || "Downloads Center"}
            </h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              Access product specifications, certifications, brochures, and more
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Filters Panel */}
        <div
          className={`bg-white rounded-2xl p-6 shadow-sm mb-8 border border-slate-100 ${isRTL ? "text-right" : ""}`}
        >
          <div
            className={`flex flex-col md:flex-row gap-4 ${isRTL ? "md:flex-row-reverse" : ""}`}
          >
            {/* Search Input */}
            <div className="flex-1 relative">
              <Search
                className={`absolute top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 ${isRTL ? "right-4" : "left-4"}`}
              />
              <input
                type="text"
                placeholder={t("search") || "Search resources..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full h-12 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F4788] transition-all ${isRTL ? "pr-12 text-right" : "pl-12"}`}
              />
            </div>

            {/* Category Dropdown (Visible on all screens, essential for mobile) */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full md:w-[200px] h-12 px-4 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F4788] bg-white cursor-pointer"
            >
              {resourceCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            {/* Language Dropdown */}
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full md:w-[150px] h-12 px-4 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F4788] bg-white cursor-pointer"
            >
              <option value="all">All Languages</option>
              <option value="English">English</option>
              <option value="Persian">Persian (فارسی)</option>
              <option value="Arabic">Arabic (العربية)</option>
            </select>
          </div>
        </div>

        {/* Category Tabs (Desktop Only) */}
        <div
          className={`hidden md:flex flex-wrap gap-3 mb-8 ${isRTL ? "flex-row-reverse justify-center" : "justify-center"}`}
        >
          {resourceCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                selectedCategory === cat.id
                  ? "bg-[#1F4788] text-white shadow-md transform scale-105"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
              } ${isRTL ? "flex-row-reverse" : ""}`}
            >
              <cat.icon className="w-4 h-4" />
              {cat.name}
            </button>
          ))}
        </div>

        {/* Resources Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            // Loading Skeletons
            Array(6)
              .fill(0)
              .map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-pulse"
                >
                  <div
                    className={`flex justify-between mb-4 ${isRTL ? "flex-row-reverse" : ""}`}
                  >
                    <div className="h-12 w-12 bg-slate-200 rounded-xl" />
                    <div className="h-6 w-20 bg-slate-200 rounded-full" />
                  </div>
                  <div className="h-6 w-3/4 bg-slate-200 rounded mb-3" />
                  <div className="h-4 w-1/2 bg-slate-200 rounded mb-6" />
                  <div className="h-10 w-full bg-slate-200 rounded-lg" />
                </div>
              ))
          ) : filteredResources.length === 0 ? (
            // Empty State
            <div className="col-span-1 md:col-span-2 lg:col-span-3 text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-10 h-10 text-slate-400" />
              </div>
              <h3 className="text-xl font-semibold text-slate-700 mb-2">
                No resources found
              </h3>
              <p className="text-slate-500">
                Try adjusting your search or filters to find what you're looking
                for.
              </p>
            </div>
          ) : (
            // Resources List
            filteredResources.map((resource) => {
              const IconComponent = getIcon(resource.category);
              return (
                <div
                  key={resource._id || resource.id}
                  className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 group flex flex-col h-full"
                >
                  {/* Header: Icon & Type Badge */}
                  <div
                    className={`flex items-start justify-between mb-4 ${isRTL ? "flex-row-reverse" : ""}`}
                  >
                    <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-[#1F4788]/10 transition-colors border border-slate-100">
                      <IconComponent className="w-6 h-6 text-[#1F4788]" />
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${getCategoryColor(resource.category)}`}
                    >
                      {resource.file_type || "PDF"}
                    </span>
                  </div>

                  {/* Content: Title */}
                  <h3
                    className={`font-bold text-lg text-slate-900 mb-3 line-clamp-2 group-hover:text-[#1F4788] transition-colors ${isRTL ? "text-right" : ""}`}
                  >
                    {resource.title}
                  </h3>

                  {/* Meta Info */}
                  <div
                    className={`flex flex-wrap items-center gap-3 text-sm text-slate-500 mb-6 mt-auto ${isRTL ? "flex-row-reverse" : ""}`}
                  >
                    <span className="bg-slate-100 px-2 py-0.5 rounded text-xs font-medium">
                      {resource.file_size || "Unknown"}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span>{resource.language || "English"}</span>
                    <span className="text-slate-300">•</span>
                    <span>{formatDate(resource.created_date)}</span>
                  </div>

                  {/* Download Button */}
                  <a
                    href={
                      resource.file_path?.startsWith("http")
                        ? resource.file_path
                        : `${API_URL}/${resource.file_path}`
                    }
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-[#1F4788] hover:bg-[#2E5FA0] text-white font-semibold py-3 rounded-xl transition-colors inline-flex items-center justify-center gap-2 shadow-lg shadow-blue-900/10 group-hover:shadow-blue-900/20"
                  >
                    <Download className="w-4 h-4" />
                    {t("download") || "Download File"}
                  </a>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
