import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { blogAPI } from "../../api/blog";

import {
  Search,
  CalendarDays,
  Clock,
  User,
  ArrowLeft,
  ArrowRight,
  Loader2,
  FileQuestion,
  TrendingUp,
  Newspaper,
} from "lucide-react";

const Blog = () => {
  const { language, dir } = useLanguage();
  const isRTL = dir === "rtl";

  const txt = (fa, en, ar) => {
    if (language === "en") return en;
    if (language === "ar") return ar;
    return fa;
  };

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const categoriesList = [
    {
      value: "all",
      label: txt("همه مقالات", "All Articles", "جميع المقالات"),
    },
    {
      value: "industry",
      label: txt("صنعت فولاد", "Steel Industry", "صناعة الفولاذ"),
    },
    {
      value: "technical",
      label: txt("مقالات فنی", "Technical Articles", "مقالات فنية"),
    },
    {
      value: "company",
      label: txt("اخبار شرکت", "Company News", "أخبار الشركة"),
    },
    {
      value: "market",
      label: txt("روند بازار", "Market Trends", "اتجاهات السوق"),
    },
    { value: "news", label: txt("تازه‌ها", "Latest News", "الأخبار") },
  ];

  const categoryColors = {
    news: "bg-blue-50 text-blue-600 border-blue-100",
    industry: "bg-slate-800 text-white border-slate-700",
    company: "bg-emerald-50 text-emerald-600 border-emerald-100",
    technical: "bg-orange-50 text-orange-600 border-orange-100",
    market: "bg-cyan-50 text-cyan-600 border-cyan-100",
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const getLocalizedField = (obj, field) => {
    if (!obj) return "";
    if (language === "fa") return obj[`${field}_fa`] || obj[field] || "";
    if (language === "ar") return obj[`${field}_ar`] || obj[field] || "";
    return obj[field] || "";
  };

  const getImageUrl = (path) => {
    if (!path)
      return "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80";
    if (path.startsWith("http")) return path;
    return `${API_URL}/${path.replace(/\\/g, "/")}`;
  };

  const formatDate = (date) => {
    if (!date) return txt("اخیراً", "Recently", "مؤخراً");
    const d = new Date(date);
    if (language === "fa") {
      return new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(d);
    }
    if (language === "ar") {
      return new Intl.DateTimeFormat("ar-SA", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(d);
    }
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(d);
  };

  useEffect(() => {
    const fetchPosts = async () => {
      setIsLoading(true);
      try {
        const params = {
          page,
          search: searchQuery,
          ...(selectedCategory !== "all" && { category: selectedCategory }),
        };
        const data = await blogAPI.getPosts(params);
        if (data && data.posts) {
          setPosts(data.posts);
          setTotalPages(data.pages || 1);
        } else {
          setPosts([]);
        }
      } catch (error) {
        console.error("Error fetching posts:", error);
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(() => fetchPosts(), 500);
    return () => clearTimeout(timer);
  }, [selectedCategory, searchQuery, page]);

  const recentPosts = [...posts]
    .sort((a, b) => new Date(b.published_date) - new Date(a.published_date))
    .slice(0, 5);

  const SkeletonLoader = () => (
    <div className="bg-white rounded-2xl overflow-hidden flex flex-col md:flex-row border border-slate-100 mb-6 animate-pulse">
      <div className="h-56 md:h-auto md:w-72 bg-slate-200" />
      <div className="p-6 flex-1 space-y-4">
        <div className="h-4 w-24 bg-slate-200 rounded-md" />
        <div className="h-6 w-3/4 bg-slate-200 rounded-md" />
        <div className="h-4 w-full bg-slate-200 rounded-md" />
        <div className="h-4 w-2/3 bg-slate-200 rounded-md" />
      </div>
    </div>
  );

  return (
    <div
      className="min-h-screen bg-slate-50"
      style={{ fontFamily: "Vazirmatn, sans-serif" }}
    >
      {/* Hero Section */}
      <div className="bg-gradient-to-bl from-[#1F4788] via-[#1a3d75] to-[#0f2847] py-16 md:py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-40 h-40 border border-white/30 rounded-full"></div>
          <div className="absolute bottom-5 right-20 w-60 h-60 border border-white/20 rounded-full"></div>
          <div className="absolute top-1/2 left-1/3 w-20 h-20 border border-white/20 rounded-full"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-blue-100 text-xs font-medium px-5 py-2 rounded-full mb-6">
            <Newspaper className="w-4 h-4" />
            {txt(
              "مجله تخصصی فولاد پارسین",
              "Parsian Steel Magazine",
              "مجلة بارسيان للفولاذ",
            )}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-4">
            {txt(
              "مقالات و اخبار صنعت فولاد",
              "Steel Industry Articles & News",
              "مقالات وأخبار صناعة الفولاذ",
            )}
          </h1>
          <p className="text-blue-100/90 text-sm md:text-base font-medium max-w-2xl mx-auto leading-relaxed">
            {txt(
              "آخرین تحلیل‌ها، اخبار و مقالات تخصصی در حوزه صنعت فولاد و فلزات",
              "Latest analyses, news and specialized articles in the steel and metals industry",
              "أحدث التحليلات والأخبار والمقالات المتخصصة في صناعة الفولاذ والمعادن",
            )}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Search Box */}
            <div className="relative group">
              <Search
                className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? "right-4" : "left-4"} h-5 w-5 text-slate-400 group-focus-within:text-[#1F4788] transition-colors`}
              />
              <input
                type="text"
                placeholder={txt(
                  "جستجو در مقالات...",
                  "Search articles...",
                  "البحث في المقالات...",
                )}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full h-14 bg-white border border-slate-200 rounded-xl text-sm ${isRTL ? "pr-12 pl-4" : "pl-12 pr-4"} focus:outline-none focus:ring-2 focus:ring-[#1F4788]/20 focus:border-[#1F4788] transition-all shadow-sm`}
              />
            </div>

            {/* Posts List */}
            {isLoading ? (
              <>
                <SkeletonLoader />
              </>
            ) : posts.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center">
                <FileQuestion className="w-16 h-16 text-slate-300 mb-4" />
                <h3 className="text-xl font-bold text-slate-700 mb-2">
                  {txt(
                    "مقاله‌ای یافت نشد",
                    "No Articles Found",
                    "لم يتم العثور على مقالات",
                  )}
                </h3>
                <p className="text-slate-500 text-sm">
                  {txt(
                    "لطفاً عبارت دیگری را جستجو کنید یا دسته‌بندی را تغییر دهید",
                    "Please try a different search term or change the category",
                    "يرجى تجربة مصطلح بحث آخر أو تغيير الفئة",
                  )}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {posts.map((post) => (
                  <article
                    key={post._id}
                    className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col md:flex-row border border-slate-100"
                  >
                    <div className="relative h-60 md:h-auto md:w-72 flex-shrink-0 overflow-hidden">
                      <img
                        src={getImageUrl(post.featured_image)}
                        alt={getLocalizedField(post, "title")}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      {post.category && (
                        <div
                          className={`absolute top-4 ${isRTL ? "right-4" : "left-4"} px-3 py-1.5 border rounded-lg text-xs font-bold ${categoryColors[post.category] || "bg-slate-100 text-slate-700"}`}
                        >
                          {categoriesList.find((c) => c.value === post.category)
                            ?.label || post.category}
                        </div>
                      )}
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500 mb-4">
                          <span className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md">
                            <CalendarDays className="h-4 w-4" />
                            {formatDate(post.published_date)}
                          </span>
                          {post.read_time_minutes && (
                            <span className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md">
                              <Clock className="h-4 w-4" />
                              {post.read_time_minutes}{" "}
                              {txt("دقیقه", "min", "دقيقة")}
                            </span>
                          )}
                        </div>
                        <h2 className="text-xl font-bold text-slate-800 mb-3 group-hover:text-[#1F4788] transition-colors leading-tight line-clamp-2">
                          {getLocalizedField(post, "title")}
                        </h2>
                        <p className="text-slate-600 line-clamp-2 text-sm leading-relaxed mb-6">
                          {getLocalizedField(post, "excerpt")}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                        {post.author ? (
                          <span className="flex items-center gap-2 text-sm font-medium text-slate-600">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                              <User className="h-4 w-4" />
                            </div>
                            {post.author}
                          </span>
                        ) : (
                          <div />
                        )}
                        <Link
                          to={`/blog/${post.slug}`}
                          className="inline-flex items-center gap-2 text-[#1F4788] font-bold text-sm hover:text-[#153466] transition-colors"
                        >
                          {txt("ادامه مطلب", "Read More", "اقرأ المزيد")}
                          {isRTL ? (
                            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                          ) : (
                            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                          )}
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 pt-8">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {txt("قبلی", "Previous", "السابق")}
                </button>
                <span className="px-4 py-2 bg-slate-100 rounded-lg text-sm font-bold text-slate-700">
                  {txt("صفحه", "Page", "صفحة")} {page} {txt("از", "of", "من")}{" "}
                  {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {txt("بعدی", "Next", "التالي")}
                </button>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1 space-y-6">
            {/* Categories */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="font-bold text-lg text-slate-800 mb-5 flex items-center gap-2">
                <span className="w-1.5 h-5 bg-[#1F4788] rounded-full"></span>
                {txt("دسته‌بندی‌ها", "Categories", "الفئات")}
              </h3>
              <div className="flex flex-col gap-2">
                {categoriesList.map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => {
                      setSelectedCategory(cat.value);
                      setPage(1);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      selectedCategory === cat.value
                        ? "bg-[#1F4788] text-white shadow-md"
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Recent Posts */}
            {recentPosts.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h3 className="font-bold text-lg text-slate-800 mb-5 flex items-center gap-2">
                  <span className="w-1.5 h-5 bg-[#00A9CE] rounded-full"></span>
                  {txt("آخرین مطالب", "Recent Posts", "أحدث المقالات")}
                </h3>
                <div className="space-y-4">
                  {recentPosts.map((post) => (
                    <Link
                      key={post._id}
                      to={`/blog/${post.slug}`}
                      className="flex gap-4 group items-start"
                    >
                      <img
                        src={getImageUrl(post.featured_image)}
                        alt={getLocalizedField(post, "title")}
                        className="w-20 h-20 object-cover rounded-xl flex-shrink-0 border border-slate-100"
                      />
                      <div className="flex-1">
                        <h4 className="text-sm font-bold text-slate-700 group-hover:text-[#1F4788] transition-colors leading-tight line-clamp-2 mb-2">
                          {getLocalizedField(post, "title")}
                        </h4>
                        <p className="text-xs text-slate-400 font-medium">
                          {formatDate(post.published_date)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* CTA Box */}
            <div className="bg-gradient-to-br from-[#1F4788] to-[#153466] rounded-2xl p-6 text-center shadow-lg">
              <TrendingUp className="w-12 h-12 text-white mx-auto mb-4" />
              <h3 className="text-lg font-bold text-white mb-2">
                {txt(
                  "نیاز به مشاوره دارید؟",
                  "Need Consultation?",
                  "هل تحتاج إلى استشارة؟",
                )}
              </h3>
              <p className="text-blue-100 text-sm mb-4 leading-relaxed">
                {txt(
                  "کارشناسان ما آماده پاسخگویی به سوالات شما هستند",
                  "Our experts are ready to answer your questions",
                  "خبراؤنا مستعدون للإجابة على أسئلتكم",
                )}
              </p>
              <Link
                to="/contact"
                className="inline-block bg-white text-[#1F4788] hover:bg-slate-100 font-semibold text-sm px-6 py-3 rounded-lg transition-all"
              >
                {txt("تماس با ما", "Contact Us", "اتصل بنا")}
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Blog;
