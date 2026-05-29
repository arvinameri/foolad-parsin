import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { getPostBySlug } from "../../api/blog";
import { format } from "date-fns";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  User,
  Clock,
  Loader2,
  AlertCircle,
} from "lucide-react";

export default function BlogPost() {
  const { slug } = useParams();
  const { t, isRTL, language } = useLanguage();
  const Arrow = isRTL ? ArrowRight : ArrowLeft;

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        // دریافت مقاله با اسلاگ
        const data = await getPostBySlug(slug);
        setPost(data);
      } catch (err) {
        console.error("Error fetching post:", err);
        setError("Post not found");
      } finally {
        setLoading(false);
      }
    };

    if (slug) fetchPost();
  }, [slug]);

  const getLocalizedField = (obj, field) => {
    if (!obj) return "";
    if (language === "fa") return obj[`${field}_fa`] || obj[field] || "";
    if (language === "ar") return obj[`${field}_ar`] || obj[field] || "";
    return obj[field] || "";
  };

  const getImageUrl = (path) => {
    if (!path)
      return "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&q=80";
    if (path.startsWith("http")) return path;
    return `${API_URL}/${path.replace(/\\/g, "/")}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 text-[#1F4788] animate-spin" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-center px-4">
        <AlertCircle className="w-16 h-16 text-slate-300 mb-4" />
        <h1 className="text-2xl font-bold text-slate-800 mb-2">
          Article Not Found
        </h1>
        <Link to="/blog" className="text-[#1F4788] hover:underline font-medium">
          Back to Blog
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 animate-in fade-in duration-500">
      <div className="max-w-4xl mx-auto px-4">
        <Link
          to="/blog"
          className={`inline-flex items-center gap-2 text-slate-500 hover:text-[#1F4788] mb-8 transition-colors ${isRTL ? "flex-row-reverse" : ""}`}
        >
          <Arrow className="w-4 h-4" />
          {t("backToBlog") || "Back to Blog"}
        </Link>

        <article className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="relative h-64 md:h-96 w-full">
            <img
              src={getImageUrl(post.featured_image)}
              alt={getLocalizedField(post, "title")}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>

            <div
              className={`absolute bottom-0 left-0 right-0 p-6 md:p-10 text-white ${isRTL ? "text-right" : ""}`}
            >
              {post.category && (
                <span className="inline-block px-3 py-1 bg-[#00A9CE] rounded-lg text-xs font-bold uppercase mb-3 shadow-sm">
                  {post.category}
                </span>
              )}
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-4">
                {getLocalizedField(post, "title")}
              </h1>

              <div
                className={`flex flex-wrap items-center gap-6 text-sm text-white/90 ${isRTL ? "flex-row-reverse" : ""}`}
              >
                <span className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  {post.author || "Admin"}
                </span>
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {post.published_date
                    ? format(new Date(post.published_date), "MMMM d, yyyy")
                    : ""}
                </span>
              </div>
            </div>
          </div>

          <div
            className={`p-6 md:p-10 lg:p-12 leading-relaxed text-lg text-slate-700 ${isRTL ? "text-right" : ""}`}
          >
            <div
              dangerouslySetInnerHTML={{
                __html: getLocalizedField(post, "content").replace(
                  /\n/g,
                  "<br />",
                ),
              }}
              className="prose prose-lg max-w-none prose-headings:text-[#1F4788] prose-a:text-[#00A9CE]"
            />
          </div>
        </article>
      </div>
    </div>
  );
}
