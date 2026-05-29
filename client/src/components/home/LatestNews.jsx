import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { getLatestPosts } from "../../api/blog"; // 1. اتصال به API
import {
  ArrowRight,
  ArrowLeft,
  Calendar,
  Clock,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";

export default function LatestNews() {
  const { t, isRTL, language } = useLanguage();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  // 2. این آرایه خالی است و منتظر پر شدن از سمت سرور است
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // آدرس پایه عکس‌ها
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // 3. دریافت اطلاعات واقعی از دیتابیس
  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        // درخواست به سرور برای گرفتن ۳ پست آخر
        const data = await getLatestPosts(3);
        // بررسی اینکه آیا دیتا آرایه است یا خیر
        const newsArray = Array.isArray(data) ? data : data.posts || [];
        setPosts(newsArray);
      } catch (err) {
        console.error("Failed to fetch news:", err);
        setError("Could not load latest news.");
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  // Helper برای دریافت متن ترجمه شده (اگر فیلدهای دیتابیس fa/ar داشته باشند)
  const getLocalizedField = (post, field) => {
    if (language === "fa") return post[`${field}_fa`] || post[field];
    if (language === "ar") return post[`${field}_ar`] || post[field];
    return post[field];
  };

  // Helper برای ساخت لینک عکس
  const getImageUrl = (path) => {
    if (!path)
      return "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80"; // عکس پیش‌فرض
    if (path.startsWith("http")) return path;
    return `${API_URL}/${path.replace(/\\/g, "/")}`;
  };

  // اگر هنوز دیتایی نیست یا لودینگ تمام شده و پستی نیست، سکشن را نشان نده
  if (!loading && posts.length === 0) return null;

  return (
    <section className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div
          className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-12 ${isRTL ? "md:flex-row-reverse text-right" : ""}`}
        >
          <div>
            <span className="text-[#00A9CE] font-bold text-sm uppercase tracking-wider mb-2 block animate-in slide-in-from-bottom-2 fade-in duration-700">
              {t("blog") || "Our Blog"}
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 animate-in slide-in-from-bottom-3 fade-in duration-700">
              {t("latestNews") || "Latest News & Insights"}
            </h2>
          </div>
          <Link
            to="/blog"
            className="animate-in slide-in-from-bottom-3 fade-in duration-700"
          >
            <button className="group border border-[#1F4788] text-[#1F4788] hover:bg-[#1F4788] hover:text-white px-6 py-2.5 rounded-lg font-semibold transition-all inline-flex items-center gap-2">
              {t("readMore") || "View All Articles"}
              <Arrow
                className={`h-4 w-4 transition-transform ${isRTL ? "group-hover:-translate-x-1" : "group-hover:translate-x-1"}`}
              />
            </button>
          </Link>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {loading ? (
            // Loading Skeleton
            [1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl overflow-hidden shadow-sm h-96 animate-pulse border border-slate-100"
              >
                <div className="h-48 bg-slate-200" />
                <div className="p-6 space-y-4">
                  <div className="h-4 w-24 bg-slate-200 rounded" />
                  <div className="h-6 w-full bg-slate-200 rounded" />
                  <div className="h-4 w-2/3 bg-slate-200 rounded" />
                </div>
              </div>
            ))
          ) : error ? (
            <div className="col-span-3 text-center py-12 text-slate-500 bg-white rounded-2xl border border-red-100">
              <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-2" />
              <p>{error}</p>
            </div>
          ) : (
            posts.map((post, index) => (
              <Link
                key={post._id} // استفاده از ID واقعی مونگو
                to={`/blog/${post.slug}`} // لینک با اسلاگ واقعی
                className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full border border-slate-100 animate-in fade-in zoom-in duration-500 fill-mode-backwards"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Image */}
                <div className="relative h-52 overflow-hidden bg-slate-100">
                  <img
                    src={getImageUrl(post.featured_image)}
                    alt={getLocalizedField(post, "title")}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60" />

                  {post.category && (
                    <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold uppercase bg-white/90 text-slate-800 backdrop-blur-sm shadow-sm">
                      {post.category}
                    </span>
                  )}
                </div>

                {/* Content */}
                <div
                  className={`p-6 flex-1 flex flex-col ${isRTL ? "text-right" : ""}`}
                >
                  <div
                    className={`flex items-center gap-4 text-xs text-slate-500 mb-3 ${isRTL ? "flex-row-reverse" : ""}`}
                  >
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {post.published_date
                        ? format(new Date(post.published_date), "MMM d, yyyy")
                        : ""}
                    </span>
                    {post.read_time_minutes && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {post.read_time_minutes} min
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-xl text-slate-900 mb-3 line-clamp-2 group-hover:text-[#1F4788] transition-colors">
                    {getLocalizedField(post, "title")}
                  </h3>

                  <p className="text-slate-600 text-sm line-clamp-3 mb-4 flex-1 leading-relaxed">
                    {getLocalizedField(post, "excerpt")}
                  </p>

                  <div
                    className={`flex items-center text-[#1F4788] font-bold text-sm mt-auto ${isRTL ? "flex-row-reverse" : ""}`}
                  >
                    {t("readMore") || "Read More"}
                    <Arrow
                      className={`w-4 h-4 transition-transform ${isRTL ? "mr-2 group-hover:-translate-x-1" : "ml-2 group-hover:translate-x-1"}`}
                    />
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
