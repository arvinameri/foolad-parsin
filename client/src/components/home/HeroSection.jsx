// client/src/components/home/HeroSection.jsx
// اسلایدر حرفه‌ای — ۳ اسلاید، انیمیشن Ken Burns + fade، متن سه‌زبانه
import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

// ─── ۳ اسلاید — عکس‌ها را بعداً جایگزین کنید ────────────
const SLIDES = [
  {
    id: 1,
    image: "/images/hero-slide-1.jpg",
    badge: {
      fa: "گواهینامه ISO 9001:2015",
      en: "ISO 9001:2015 Certified",
      ar: "معتمد ISO 9001:2015",
    },
    title: {
      fa: "صادرات فولاد جهانی\nبا کیفیت برتر",
      en: "Premium Global\nSteel Exports",
      ar: "تصدير الفولاذ الممتاز\nعالميًا",
    },
    desc: {
      fa: "شریک مورد اعتماد شما برای محصولات فولادی با کیفیت بالا — ارائه خدمات به بیش از ۵۰ کشور.",
      en: "Your trusted partner for high-quality steel products — serving 50+ countries worldwide.",
      ar: "شريكك الموثوق لمنتجات الصلب عالية الجودة — نخدم أكثر من 50 دولة.",
    },
    cta1: { fa: "درخواست قیمت", en: "Request Quote", ar: "طلب عرض سعر" },
    href1: "/quote-request",
  },
  {
    id: 2,
    image: "/images/hero-slide-2.png",
    badge: {
      fa: "بیش از ۲۰ سال تجربه",
      en: "20+ Years Experience",
      ar: "أكثر من 20 عاماً من الخبرة",
    },
    title: {
      fa: "تأمین‌کننده معتبر\nمیلگرد و ورق فولادی",
      en: "Trusted Supplier of\nRebar & Steel Sheet",
      ar: "مورد موثوق لحديد\nالتسليح والألواح الفولادية",
    },
    desc: {
      fa: "با بزرگ‌ترین کارخانه‌های ایران همکاری مستقیم داریم و قیمت‌ها را روزانه به‌روزرسانی می‌کنیم.",
      en: "We work directly with Iran's largest mills and update prices daily for accuracy.",
      ar: "نعمل مباشرة مع أكبر مصانع إيران ونحدّث الأسعار يومياً.",
    },
    cta1: { fa: "درباره ما", en: "About Us", ar: "من نحن" },
    href1: "/about",
  },
];

// ─── Stats strip ──────────────────────────────────────────
const STATS = [
  { fa: "۲۰+ سال تجربه", en: "20+ Years", ar: "20+ عاماً" },
  { fa: "۵۰+ کشور", en: "50+ Countries", ar: "50+ دولة" },
  { fa: "۳۵+ محصول", en: "35+ Products", ar: "35+ منتج" },
  { fa: "۹۸٪ رضایت", en: "98% Satisfied", ar: "98% رضا" },
];

export default function HeroSection() {
  const { language, isRTL } = useLanguage();
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [visible, setVisible] = useState(true);
  const total = SLIDES.length;

  const goTo = useCallback(
    (idx) => {
      if (animating) return;
      setAnimating(true);
      setVisible(false);
      setTimeout(() => {
        setCurrent(idx);
        setVisible(true);
        setAnimating(false);
      }, 500);
    },
    [animating],
  );

  const next = () => goTo((current + 1) % total);
  const prev = () => goTo((current - 1 + total) % total);

  // Auto-play
  useEffect(() => {
    const id = setInterval(next, 6000);
    return () => clearInterval(id);
  }, [current, animating]);

  const slide = SLIDES[current];
  const lang = language;

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ height: "calc(100vh - 104px)", minHeight: 500, maxHeight: 820 }}
    >
      {/* ── Background Images (Ken Burns) ─────────────────── */}
      {SLIDES.map((s, i) => (
        <div
          key={s.id}
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: i === current ? 1 : 0, zIndex: 0 }}
        >
          <img
            src={s.image}
            alt=""
            className="w-full h-full object-cover"
            style={{
              transform: i === current ? "scale(1.06)" : "scale(1)",
              transition: "transform 7s ease-in-out",
            }}
          />
          {/* Gradient overlay */}
          <div
            className="absolute inset-0"
            style={{
              background: isRTL
                ? "linear-gradient(to left, rgba(15,23,42,0.92) 0%, rgba(15,23,42,0.6) 55%, transparent 100%)"
                : "linear-gradient(to right, rgba(15,23,42,0.92) 0%, rgba(15,23,42,0.6) 55%, transparent 100%)",
            }}
          />
        </div>
      ))}

      {/* ── Decorative blobs ──────────────────────────────── */}
      <div className="absolute top-16 right-16 w-64 h-64 bg-[#1F4788]/25 rounded-full blur-3xl pointer-events-none z-10" />
      <div className="absolute bottom-24 left-16 w-80 h-80 bg-[#00A9CE]/15 rounded-full blur-3xl pointer-events-none z-10" />

      {/* ── Content ───────────────────────────────────────── */}
      <div className="relative z-20 h-full flex flex-col justify-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
          <div className={`max-w-2xl ${isRTL ? "mr-auto" : "ml-0"}`}>
            {/* Badge */}
            <div
              className="transition-all duration-500"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(12px)",
              }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#00A9CE]/20 border border-[#00A9CE]/30 text-[#00A9CE] rounded-full text-xs sm:text-sm font-semibold mb-5 backdrop-blur-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00A9CE] animate-pulse" />
                {slide.badge[lang] || slide.badge.fa}
              </span>
            </div>

            {/* Title */}
            <div
              className="transition-all duration-500 delay-100"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(16px)",
              }}
            >
              <h1
                className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-5 whitespace-pre-line"
                dir={isRTL ? "rtl" : "ltr"}
              >
                {(slide.title[lang] || slide.title.fa)
                  .split("\n")
                  .map((line, i) => (
                    <span key={i}>
                      {i === 1 ? (
                        <span className="text-[#00A9CE]">{line}</span>
                      ) : (
                        line
                      )}
                      {i < 1 && "\n"}
                    </span>
                  ))}
              </h1>
            </div>

            {/* Description */}
            <div
              className="transition-all duration-500 delay-200"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(16px)",
              }}
            >
              <p className="text-base sm:text-lg text-slate-300 mb-8 leading-relaxed max-w-xl">
                {slide.desc[lang] || slide.desc.fa}
              </p>
            </div>

            {/* Button — فقط یک دکمه */}
            <div
              className={`flex mb-10 transition-all duration-500 delay-300 ${isRTL ? "justify-start" : ""}`}
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(16px)",
              }}
            >
              <Link to={slide.href1}>
                <button className="bg-[#00A9CE] hover:bg-[#0090B0] text-white px-7 py-3.5 text-base font-bold rounded-xl shadow-lg shadow-[#00A9CE]/30 transition-all hover:-translate-y-0.5 hover:shadow-xl inline-flex items-center justify-center gap-2 w-full sm:w-auto">
                  {slide.cta1[lang] || slide.cta1.fa}
                  {isRTL ? (
                    <ArrowLeft className="w-4 h-4" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                </button>
              </Link>
            </div>

            {/* Trust badges */}
            <div
              className={`flex items-center gap-3 flex-wrap transition-all duration-500 delay-500 ${isRTL ? "flex-row-reverse" : ""}`}
              style={{ opacity: visible ? 1 : 0 }}
            >
              {["ISO", "ASTM", "API", "EN"].map((b) => (
                <div
                  key={b}
                  className="w-11 h-11 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm border border-white/10 transition-colors cursor-default"
                >
                  <span className="text-white font-bold text-xs">{b}</span>
                </div>
              ))}
              <div className="w-px h-8 bg-white/20 mx-1" />
              <p className="text-slate-400 text-xs sm:text-sm">
                {lang === "fa"
                  ? "مورد اعتماد ۵۰۰+ شرکت جهانی"
                  : lang === "ar"
                    ? "موثوق من 500+ شركة عالمية"
                    : "Trusted by 500+ companies worldwide"}
              </p>
            </div>
          </div>
        </div>

        {/* ── Stats strip ──────────────────────────────────── */}
        <div className="absolute bottom-0 left-0 right-0 z-30">
          <div className="bg-[#1F4788]/80 backdrop-blur-md border-t border-white/10">
            <div className="max-w-7xl mx-auto px-4">
              <div
                className={`flex divide-x divide-white/10 ${isRTL ? "flex-row-reverse divide-x-reverse" : ""}`}
              >
                {STATS.map((s, i) => (
                  <div key={i} className="flex-1 py-3 text-center">
                    <p className="text-white font-bold text-sm sm:text-base">
                      {s[lang] || s.fa}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Navigation Arrows ────────────────────────────────── */}
      <button
        onClick={isRTL ? next : prev}
        className="absolute top-1/2 left-4 -translate-y-1/2 z-30 w-10 h-10 bg-white/10 hover:bg-white/25 border border-white/20 rounded-full flex items-center justify-center text-white transition-all hover:scale-110 backdrop-blur-sm"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={isRTL ? prev : next}
        className="absolute top-1/2 right-4 -translate-y-1/2 z-30 w-10 h-10 bg-white/10 hover:bg-white/25 border border-white/20 rounded-full flex items-center justify-center text-white transition-all hover:scale-110 backdrop-blur-sm"
        aria-label="Next slide"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* ── Dots ──────────────────────────────────────────── */}
      <div className="absolute bottom-14 right-6 z-30 flex flex-col gap-2">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={`rounded-full transition-all duration-300 ${
              i === current
                ? "w-2 h-6 bg-[#00A9CE]"
                : "w-2 h-2 bg-white/40 hover:bg-white/70"
            }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>

      {/* ── Scroll hint ─────────────────────────────────────── */}
      <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-30 hidden md:flex flex-col items-center gap-1 animate-bounce">
        <ChevronDown className="w-5 h-5 text-white/40" />
      </div>
    </section>
  );
}
