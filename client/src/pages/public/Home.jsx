import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useInView, AnimatePresence } from "framer-motion";
import CountUp from "react-countup";
import { useInView as useInViewObserver } from "react-intersection-observer";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";
import HeroSection from "../../components/home/HeroSection";
import { useLanguage } from "../../context/LanguageContext";
import * as FaIcons from "react-icons/fa";
import {
  FaShieldAlt,
  FaTruck,
  FaHeadset,
  FaChartLine,
  FaWarehouse,
  FaHandshake,
  FaPhone,
  FaEnvelope,
  FaArrowLeft,
  FaArrowRight,
  FaStar,
  FaQuoteRight,
  FaChevronDown,
  FaChevronUp,
  FaCheckCircle,
} from "react-icons/fa";

/* ═══════════════════════════════════════════════════════════════
   SVG Icons for Category Cards (مطابق طرح سایت آهن ملل)
═══════════════════════════════════════════════════════════════ */
const CategoryIcons = {
  rebar: () => (
    <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
      <rect
        x="8"
        y="20"
        width="6"
        height="50"
        rx="2"
        fill="#c5cad3"
        stroke="#9ca3af"
        strokeWidth="1"
      />
      <rect
        x="20"
        y="12"
        width="6"
        height="58"
        rx="2"
        fill="#b0b7c3"
        stroke="#9ca3af"
        strokeWidth="1"
      />
      <rect
        x="32"
        y="18"
        width="6"
        height="52"
        rx="2"
        fill="#c5cad3"
        stroke="#9ca3af"
        strokeWidth="1"
      />
      <rect
        x="44"
        y="10"
        width="6"
        height="60"
        rx="2"
        fill="#b0b7c3"
        stroke="#9ca3af"
        strokeWidth="1"
      />
      <rect
        x="56"
        y="16"
        width="6"
        height="54"
        rx="2"
        fill="#c5cad3"
        stroke="#9ca3af"
        strokeWidth="1"
      />
      <rect
        x="68"
        y="22"
        width="6"
        height="48"
        rx="2"
        fill="#b0b7c3"
        stroke="#9ca3af"
        strokeWidth="1"
      />
      {/* خطوط عرضی آجدار */}
      {[24, 32, 40, 48, 56].map((y, i) => (
        <line
          key={i}
          x1="5"
          y1={y}
          x2="77"
          y2={y}
          stroke="#d1d5db"
          strokeWidth="0.5"
          strokeDasharray="2 3"
        />
      ))}
    </svg>
  ),
  sheet: () => (
    <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
      <rect
        x="10"
        y="20"
        width="55"
        height="4"
        rx="1"
        fill="#d1d5db"
        stroke="#9ca3af"
        strokeWidth="0.5"
      />
      <rect
        x="12"
        y="26"
        width="55"
        height="4"
        rx="1"
        fill="#c5cad3"
        stroke="#9ca3af"
        strokeWidth="0.5"
      />
      <rect
        x="14"
        y="32"
        width="55"
        height="4"
        rx="1"
        fill="#b8bfc9"
        stroke="#9ca3af"
        strokeWidth="0.5"
      />
      <rect
        x="12"
        y="38"
        width="55"
        height="4"
        rx="1"
        fill="#c5cad3"
        stroke="#9ca3af"
        strokeWidth="0.5"
      />
      <rect
        x="10"
        y="44"
        width="55"
        height="4"
        rx="1"
        fill="#d1d5db"
        stroke="#9ca3af"
        strokeWidth="0.5"
      />
      <rect
        x="12"
        y="50"
        width="55"
        height="4"
        rx="1"
        fill="#c5cad3"
        stroke="#9ca3af"
        strokeWidth="0.5"
      />
      <rect
        x="14"
        y="56"
        width="55"
        height="4"
        rx="1"
        fill="#b8bfc9"
        stroke="#9ca3af"
        strokeWidth="0.5"
      />
      {/* لوله‌ای رول */}
      <ellipse
        cx="62"
        cy="40"
        rx="12"
        ry="25"
        stroke="#9ca3af"
        strokeWidth="1.5"
        fill="none"
      />
    </svg>
  ),
  pipe: () => (
    <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
      <ellipse
        cx="25"
        cy="40"
        rx="8"
        ry="22"
        stroke="#9ca3af"
        strokeWidth="1.5"
        fill="#e5e7eb"
      />
      <rect
        x="25"
        y="18"
        width="40"
        height="44"
        fill="#d1d5db"
        stroke="#9ca3af"
        strokeWidth="1"
      />
      <ellipse
        cx="65"
        cy="40"
        rx="8"
        ry="22"
        stroke="#9ca3af"
        strokeWidth="1.5"
        fill="#e5e7eb"
      />
      <ellipse
        cx="65"
        cy="40"
        rx="4"
        ry="16"
        fill="#f3f4f6"
        stroke="#b0b7c3"
        strokeWidth="1"
      />
    </svg>
  ),
  profile: () => (
    <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
      <rect
        x="10"
        y="15"
        width="25"
        height="25"
        rx="2"
        fill="none"
        stroke="#9ca3af"
        strokeWidth="2"
      />
      <rect
        x="42"
        y="15"
        width="25"
        height="25"
        rx="2"
        fill="none"
        stroke="#9ca3af"
        strokeWidth="2"
      />
      <rect
        x="10"
        y="47"
        width="25"
        height="25"
        rx="2"
        fill="none"
        stroke="#9ca3af"
        strokeWidth="2"
      />
      <rect
        x="42"
        y="47"
        width="25"
        height="25"
        rx="2"
        fill="none"
        stroke="#9ca3af"
        strokeWidth="2"
      />
      <line x1="10" y1="27" x2="35" y2="27" stroke="#c5cad3" strokeWidth="1" />
      <line x1="42" y1="27" x2="67" y2="27" stroke="#c5cad3" strokeWidth="1" />
      <line x1="10" y1="59" x2="35" y2="59" stroke="#c5cad3" strokeWidth="1" />
      <line x1="42" y1="59" x2="67" y2="59" stroke="#c5cad3" strokeWidth="1" />
    </svg>
  ),
  angle: () => (
    <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
      <path
        d="M15 65 L15 20 L25 20 L25 55 L65 55 L65 65 Z"
        fill="#d1d5db"
        stroke="#9ca3af"
        strokeWidth="1.5"
      />
      <path
        d="M28 52 L28 23 L35 23 L35 45 L58 45 L58 52 Z"
        fill="#e5e7eb"
        stroke="#b0b7c3"
        strokeWidth="1"
      />
    </svg>
  ),
  beam: () => (
    <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
      <rect
        x="15"
        y="15"
        width="50"
        height="8"
        rx="1"
        fill="#c5cad3"
        stroke="#9ca3af"
        strokeWidth="1"
      />
      <rect
        x="35"
        y="23"
        width="10"
        height="34"
        rx="0"
        fill="#d1d5db"
        stroke="#9ca3af"
        strokeWidth="1"
      />
      <rect
        x="15"
        y="57"
        width="50"
        height="8"
        rx="1"
        fill="#c5cad3"
        stroke="#9ca3af"
        strokeWidth="1"
      />
    </svg>
  ),
  wire: () => (
    <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
      <circle
        cx="40"
        cy="40"
        r="25"
        fill="none"
        stroke="#b0b7c3"
        strokeWidth="1.5"
      />
      <circle
        cx="40"
        cy="40"
        r="20"
        fill="none"
        stroke="#c5cad3"
        strokeWidth="1"
      />
      <circle
        cx="40"
        cy="40"
        r="15"
        fill="none"
        stroke="#d1d5db"
        strokeWidth="1"
      />
      <circle
        cx="40"
        cy="40"
        r="10"
        fill="none"
        stroke="#e5e7eb"
        strokeWidth="1"
      />
      <circle
        cx="40"
        cy="40"
        r="5"
        fill="#e5e7eb"
        stroke="#d1d5db"
        strokeWidth="1"
      />
    </svg>
  ),
  ingot: () => (
    <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
      <path
        d="M20 55 L30 25 L60 25 L65 55 Z"
        fill="#d1d5db"
        stroke="#9ca3af"
        strokeWidth="1.5"
      />
      <path
        d="M30 25 L35 20 L62 20 L60 25 Z"
        fill="#e5e7eb"
        stroke="#9ca3af"
        strokeWidth="1"
      />
      <path
        d="M60 25 L62 20 L67 50 L65 55 Z"
        fill="#c5cad3"
        stroke="#9ca3af"
        strokeWidth="1"
      />
      <line
        x1="35"
        y1="35"
        x2="58"
        y2="35"
        stroke="#b0b7c3"
        strokeWidth="0.5"
      />
      <line
        x1="33"
        y1="45"
        x2="62"
        y2="45"
        stroke="#b0b7c3"
        strokeWidth="0.5"
      />
    </svg>
  ),
};

/* ═══════════════════════════════════════════════════════════════
   Animation Variants
═══════════════════════════════════════════════════════════════ */
const fadeInUp = {
  hidden: { opacity: 0, y: 50 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      delay: i * 0.1,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  }),
};

const fadeInScale = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: (i = 0) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 0.6, delay: i * 0.05, ease: "easeOut" },
  }),
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

/* ═══════════════════════════════════════════════════════════════
   Reusable: Animated Section Wrapper
═══════════════════════════════════════════════════════════════ */
function AnimatedSection({ children, className = "", id = "" }) {
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <motion.section
      ref={ref}
      id={id}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Reusable: Section Title
═══════════════════════════════════════════════════════════════ */
function SectionTitle({ title, subtitle, light = false }) {
  return (
    <div className="text-center mb-16 relative z-10">
      <motion.h2
        variants={fadeInUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className={`text-3xl md:text-[40px] font-black mb-5 tracking-tight ${
          light ? "text-white drop-shadow-md" : "text-gray-900"
        }`}
      >
        {title}
      </motion.h2>

      <motion.div
        initial={{ width: 0, opacity: 0 }}
        whileInView={{ width: "90px", opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.2, ease: "easeInOut" }}
        className={`h-1.5 mx-auto rounded-full mb-6 ${
          light
            ? "bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)]"
            : "bg-gradient-to-r from-blue-700 to-cyan-500"
        }`}
      />

      {subtitle && (
        <motion.p
          variants={fadeInUp}
          custom={1}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className={`text-[16px] md:text-[17px] font-medium max-w-2xl mx-auto leading-8 ${
            light ? "text-blue-100/90" : "text-gray-500"
          }`}
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Reusable: Stat Counter Card
═══════════════════════════════════════════════════════════════ */
function StatCard({ icon: Icon, value, suffix = "", label, index }) {
  const { ref, inView } = useInViewObserver({
    triggerOnce: true,
    threshold: 0.3,
  });

  return (
    <motion.div
      ref={ref}
      variants={fadeInScale}
      custom={index}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className="relative flex flex-col items-center p-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl hover:-translate-y-2 transition-transform duration-500 group overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-blue-500/20 flex items-center justify-center mb-6 border border-white/10 shadow-inner group-hover:scale-110 transition-transform duration-500">
        <Icon className="text-4xl text-cyan-300 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]" />
      </div>
      <div className="text-4xl md:text-[52px] font-black text-white mb-3 tabular-nums drop-shadow-md tracking-tight">
        {inView ? (
          <CountUp
            end={value}
            duration={3}
            separator=","
            suffix={suffix}
            useEasing={true}
          />
        ) : (
          "0"
        )}
      </div>
      <p className="text-blue-100/80 text-[15px] font-bold tracking-wide">
        {label}
      </p>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Reusable: FAQ Item
═══════════════════════════════════════════════════════════════ */
function FAQItem({ question, answer, index }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      variants={fadeInUp}
      custom={index}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className={`border-b border-gray-100 last:border-none transition-all duration-300 ${
        isOpen ? "bg-blue-50/30 rounded-2xl p-2" : "bg-transparent p-2"
      }`}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 text-right gap-6 group"
      >
        <span
          className={`font-extrabold text-[16px] transition-colors duration-300 ${
            isOpen ? "text-blue-800" : "text-gray-800 group-hover:text-blue-600"
          }`}
        >
          {question}
        </span>
        <span
          className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-500 shadow-sm ${
            isOpen
              ? "bg-blue-600 text-white rotate-180"
              : "bg-white border border-gray-200 text-gray-400 group-hover:border-blue-300 group-hover:text-blue-500"
          }`}
        >
          <FaChevronDown size={14} />
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-5 pt-1 text-gray-600 text-[15px] leading-8 font-medium">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN: Home Component
═══════════════════════════════════════════════════════════════ */
export default function Home() {
  const { t, dir, language } = useLanguage();
  const isRTL = dir === "rtl";

  /* ─── Helper: سه‌زبانه کردن متن‌های هاردکد ─── */
  const txt = (fa, en, ar) => {
    if (language === "en") return en;
    if (language === "ar") return ar;
    return fa;
  };

  // نگاشت کلیدهای ترجمه به اسلاگ‌ها - 100% حفظ شده
  const SLUG_MAP = {
    rebar_price: "ribbed-rebar",
    rebar_plain: "plain-rebar",
    rebar_coil: "coiled-rebar",
    rebar_stirrup: "stirrup-rebar",
    rebar_trans: "trans-rebar",
    rebar_alloy: "alloy-rebar",
    rebar_bed: "ladder-rebar",
    sheet_black: "black-sheet",
    sheet_oil: "oiled-sheet",
    sheet_galvanized: "galvanized-sheet",
    sheet_acid: "acid-washed-sheet",
    sheet_corrugated: "corrugated-sheet",
    sheet_color: "colored-sheet",
    sheet_alum: "aluminum-sheet",
    sheet_steel: "stainless-sheet",
    pipe_furniture: "furniture-pipe",
    pipe_well: "casing-pipe",
    pipe_seamless: "seamless-pipe",
    pipe_galvanized: "galvanized-pipe",
    pipe_scaffold: "scaffolding-pipe",
    pipe_industrial: "industrial-pipe",
    pipe_gas: "gas-pipe",
    prof_industrial: "industrial-profile",
    prof_furniture: "furniture-profile",
    prof_galvanized: "galvanized-profile",
    prof_column: "column-profile",
    prof_z: "z-profile",
    prof_c: "c-profile",
    prof_abro: "flashing-profile",
    prof_window: "door-window-profile",
    angle_price: "steel-angle",
    tbar_price: "t-bar",
    channel_price: "steel-channel",
    beam_ipe: "ipe-beam",
    beam_hash: "h-beam",
    beam_honeycomb: "honeycomb-beam",
    wire_mesh: "mesh",
    wire_fence: "fence-post",
    wire_truss: "steel-truss",
    wire_barbed: "barbed-wire",
    wire_plain: "steel-wire",
    wire_zigzag: "zigzag",
    ingot_steel: "steel-ingot",
    ingot_alloy: "alloy-ingot",
    raw_sponge: "sponge-iron",
    raw_ferro: "ferro-alloy",
  };

  /* ─── Category Cards Data (مطابق عکس: 4 ستون در ردیف اول، 4 ستون در ردیف دوم) ─── */
  const homeCards = [
    {
      tKey: "rebar_price",
      titleLabel: txt("قیمت میلگرد", "Rebar Price", "سعر حديد التسليح"),
      iconKey: "rebar",
      headerColor: "bg-[#2563eb]",
      items: [
        "rebar_price",
        "rebar_plain",
        "rebar_coil",
        "rebar_stirrup",
        "rebar_trans",
        "rebar_alloy",
        "rebar_bed",
      ],
    },
    {
      tKey: "cat_sheet",
      titleLabel: txt("قیمت ورق", "Sheet Price", "سعر الصفائح"),
      iconKey: "sheet",
      headerColor: "bg-[#2563eb]",
      items: [
        "sheet_black",
        "sheet_oil",
        "sheet_galvanized",
        "sheet_acid",
        "sheet_corrugated",
        "sheet_color",
        "sheet_alum",
        "sheet_steel",
      ],
    },
    {
      tKey: "cat_pipe",
      titleLabel: txt("قیمت لوله", "Pipe Price", "سعر الأنابيب"),
      iconKey: "pipe",
      headerColor: "bg-[#2563eb]",
      items: [
        "pipe_furniture",
        "pipe_well",
        "pipe_seamless",
        "pipe_galvanized",
        "pipe_scaffold",
        "pipe_industrial",
        "pipe_gas",
      ],
    },
    {
      tKey: "cat_profile",
      titleLabel: txt(
        "قیمت قوطی و پروفیل",
        "Box & Profile Price",
        "سعر البروفيل والعلب",
      ),
      iconKey: "profile",
      headerColor: "bg-[#2563eb]",
      items: [
        "prof_industrial",
        "prof_furniture",
        "prof_galvanized",
        "prof_column",
        "prof_z",
        "prof_c",
        "prof_abro",
        "prof_window",
      ],
    },
    {
      tKey: "cat_angle",
      titleLabel: txt(
        "قیمت نبشی، ناودانی و سپری",
        "Angle, Channel & T-Bar Price",
        "سعر الزوايا والقنوات",
      ),
      iconKey: "angle",
      headerColor: "bg-[#2563eb]",
      items: ["angle_price", "tbar_price", "channel_price"],
    },
    {
      tKey: "beam_price",
      titleLabel: txt("قیمت تیرآهن", "Beam Price", "سعر الجسور الفولاذية"),
      iconKey: "beam",
      headerColor: "bg-[#2563eb]",
      items: ["beam_ipe", "beam_hash", "beam_honeycomb"],
    },
    {
      tKey: "cat_wire",
      titleLabel: txt(
        "قیمت مفتولی",
        "Wire Products Price",
        "سعر المنتجات السلكية",
      ),
      iconKey: "wire",
      headerColor: "bg-[#2563eb]",
      items: [
        "wire_mesh",
        "wire_fence",
        "wire_truss",
        "wire_barbed",
        "wire_plain",
        "wire_zigzag",
      ],
    },
    {
      tKey: "cat_ingot",
      titleLabel: txt(
        "قیمت شمش و مواد اولیه",
        "Ingot & Raw Materials Price",
        "سعر السبائك والمواد الخام",
      ),
      iconKey: "ingot",
      headerColor: "bg-[#2563eb]",
      items: ["ingot_steel", "ingot_alloy", "raw_sponge", "raw_ferro"],
    },
  ];
  // ← این پایان homeCards هست که الان وجود داره

  // ──────────────────────────────────────────────
  // فیلتر کردن آیتم‌هایی که صفحه‌شان هنوز آماده نیست
  // ──────────────────────────────────────────────
  const REMOVE_SLUGS = new Set([
    "steel-angle",
    "steel-channel",
    "t-bar",
    "zigzag",
    "alloy-ingot",
    "steel-truss",
    "barbed-wire",
    "fence-post",
    "steel-wire",
    "mesh",
    "steel-stud",
    "welded-mesh",
    "circular-barbed",
    "razor-wire",
    "linear-barbed",
    "double-bent-post",
    "single-bent-post",
    "simple-fence",
    "binding-wire",
    "billet",
    "bloom",
    "slab",
    "scrap",
  ]);

  const KEYS_TO_REMOVE = new Set(
    Object.entries(SLUG_MAP)
      .filter(([_, slug]) => REMOVE_SLUGS.has(slug))
      .map(([key]) => key),
  );

  const filteredHomeCards = homeCards
    .map((card) => ({
      ...card,
      items: card.items.filter((item) => !KEYS_TO_REMOVE.has(item)),
    }))
    .filter((card) => card.items.length > 0);

  const whyUsItems = [
    {
      icon: FaChartLine,
      title: txt(
        "قیمت لحظه‌ای بازار",
        "Real-Time Market Prices",
        "أسعار السوق اللحظية",
      ),
      desc: txt(
        "آپدیت آنی و مستمر قیمت‌ها از کف بازار آهن.",
        "Instant and continuous price updates from the steel market floor.",
        "تحديث فوري ومستمر للأسعار من أرضية سوق الحديد.",
      ),
      gradient: "from-[#1e3a8a] to-blue-500",
    },
    {
      icon: FaTruck,
      title: txt(
        "ارسال سریع و سراسری",
        "Fast Nationwide Delivery",
        "توصيل سريع لجميع أنحاء البلاد",
      ),
      desc: txt(
        "تضمین ارسال به تمام نقاط ایران با باربری بیمه‌شده.",
        "Guaranteed delivery to all parts of Iran with insured freight.",
        "ضمان التوصيل إلى جميع أنحاء إيران بشحن مؤمّن.",
      ),
      gradient: "from-emerald-600 to-teal-400",
    },
    {
      icon: FaShieldAlt,
      title: txt(
        "تضمین ۱۰۰٪ اصالت",
        "100% Authenticity Guarantee",
        "ضمان الأصالة ١٠٠٪",
      ),
      desc: txt(
        "ارائه سرتیفیکیت و گواهی استاندارد ملی برای تمام کالاها.",
        "Providing certificates and national standard approvals for all products.",
        "تقديم شهادات ومعايير وطنية لجميع المنتجات.",
      ),
      gradient: "from-violet-600 to-purple-500",
    },
    {
      icon: FaHeadset,
      title: txt(
        "مشاوره تخصصی VIP",
        "VIP Expert Consultation",
        "استشارة متخصصة VIP",
      ),
      desc: txt(
        "تیم مهندسی آماده ارائه مشاوره‌های فنی رایگان قبل از خرید.",
        "Engineering team ready to provide free technical consultation before purchase.",
        "فريق هندسي مستعد لتقديم استشارات فنية مجانية قبل الشراء.",
      ),
      gradient: "from-orange-600 to-red-500",
    },
    {
      icon: FaWarehouse,
      title: txt(
        "موجودی عظیم انبار",
        "Massive Warehouse Inventory",
        "مخزون ضخم في المستودعات",
      ),
      desc: txt(
        "تامین تناژهای بالا بدون دغدغه کسری کالا در سریع‌ترین زمان.",
        "Supplying high tonnage without worrying about shortages in the fastest time.",
        "توفير حمولات كبيرة دون القلق من نقص البضائع في أسرع وقت.",
      ),
      gradient: "from-pink-600 to-rose-400",
    },
    {
      icon: FaHandshake,
      title: txt(
        "شرایط منعطف پرداخت",
        "Flexible Payment Terms",
        "شروط دفع مرنة",
      ),
      desc: txt(
        "فروش اعتباری ویژه برای پیمانکاران و مشتریان وفادار.",
        "Special credit sales for contractors and loyal customers.",
        "مبيعات ائتمانية خاصة للمقاولين والعملاء الأوفياء.",
      ),
      gradient: "from-amber-500 to-yellow-400",
    },
  ];

  const testimonials = [
    {
      name: txt(
        "مهندس احمد محمدی",
        "Eng. Ahmad Mohammadi",
        "المهندس أحمد محمدي",
      ),
      role: txt(
        "مدیرعامل شرکت ساختمانی پارس",
        "CEO of Pars Construction Co.",
        "المدير العام لشركة بارس للبناء",
      ),
      text: txt(
        "بیش از ۵ سال است که آهن‌آلات پروژه‌های خود را از این مجموعه تهیه می‌کنیم. کیفیت محصولات و قیمت‌های رقابتی بی‌نظیر است.",
        "We have been sourcing our project's steel products from this company for over 5 years. The product quality and competitive prices are unmatched.",
        "نحن نشتري منتجات الحديد لمشاريعنا من هذه المجموعة منذ أكثر من ٥ سنوات. جودة المنتجات والأسعار التنافسية لا مثيل لها.",
      ),
      rating: 5,
      avatar: txt("ا.م", "A.M", "أ.م"),
    },
    {
      name: txt("علی رضایی", "Ali Rezaei", "علي رضائي"),
      role: txt(
        "پیمانکار پروژه‌های ملی",
        "National Projects Contractor",
        "مقاول المشاريع الوطنية",
      ),
      text: txt(
        "سرعت تحویل و دقت در ارسال سفارشات واقعاً عالی است. تیم پشتیبانی هم بسیار حرفه‌ای عمل می‌کنند.",
        "The delivery speed and accuracy of order shipments are truly excellent. The support team also operates very professionally.",
        "سرعة التسليم ودقة شحن الطلبات ممتازة حقاً. فريق الدعم أيضاً يعمل باحترافية عالية.",
      ),
      rating: 5,
      avatar: txt("ع.ر", "A.R", "ع.ر"),
    },
    {
      name: txt(
        "مهندس فاطمه کریمی",
        "Eng. Fatemeh Karimi",
        "المهندسة فاطمة كريمي",
      ),
      role: txt(
        "طراح و ناظر سازه",
        "Structural Designer & Supervisor",
        "مصممة ومشرفة هياكل",
      ),
      text: txt(
        "دقت بالای قیمت‌های لحظه‌ای سایت کمک بزرگی در برآورد مالی پروژه‌هاست. یک مرجع تمام عیار.",
        "The high accuracy of the website's real-time prices is a great help in financial estimation of projects. A comprehensive reference.",
        "دقة الأسعار اللحظية العالية في الموقع تساعد كثيراً في التقدير المالي للمشاريع. مرجع شامل ومتكامل.",
      ),
      rating: 4,
      avatar: txt("ف.ک", "F.K", "ف.ك"),
    },
    {
      name: txt("رضا حسینی", "Reza Hosseini", "رضا حسيني"),
      role: txt(
        "مدیر تامین گروه صنعتی سپاهان",
        "Procurement Manager of Sepahan Industrial Group",
        "مدير التوريد لمجموعة سباهان الصناعية",
      ),
      text: txt(
        "تنوع مقاطع فولادی و داشتن موجودی دائمی باعث شده همیشه با خیال راحت خریدهایمان را انجام دهیم.",
        "The variety of steel sections and permanent inventory availability has always allowed us to make purchases with peace of mind.",
        "تنوع المقاطع الفولاذية وتوفر المخزون الدائم جعلنا دائماً نشتري براحة بال.",
      ),
      rating: 5,
      avatar: txt("ر.ح", "R.H", "ر.ح"),
    },
  ];

  const faqItems = [
    {
      q: txt(
        "چگونه می‌توانم از قیمت دقیق و نهایی محصولات مطلع شوم؟",
        "How can I find out the exact and final price of products?",
        "كيف يمكنني معرفة السعر الدقيق والنهائي للمنتجات؟",
      ),
      a: txt(
        "شما می‌توانید با مراجعه به دسته‌بندی محصولات در سایت، قیمت لحظه‌ای را مشاهده کنید. برای تایید نهایی و صدور پیش‌فاکتور، تماس با کارشناسان فروش (شماره‌های درج شده) الزامی است.",
        "You can view the real-time prices by visiting the product categories on the website. For final confirmation and issuance of a proforma invoice, contacting the sales experts (listed phone numbers) is required.",
        "يمكنك مشاهدة الأسعار اللحظية من خلال زيارة تصنيفات المنتجات في الموقع. للتأكيد النهائي وإصدار الفاتورة المبدئية، يجب الاتصال بخبراء المبيعات (الأرقام المدرجة).",
      ),
    },
    {
      q: txt(
        "آیا امکان ارسال بار به شهرستان‌ها با ماشین‌های خاص وجود دارد؟",
        "Is it possible to ship cargo to other cities with special vehicles?",
        "هل يمكن شحن البضائع إلى المدن الأخرى بمركبات خاصة؟",
      ),
      a: txt(
        "بله، ارسال بار به تمامی نقاط کشور با ناوگان مجهز (تریلی کفی، لبه‌دار، جفت و تک) و همراه با بیمه‌نامه معتبر باربری انجام می‌پذیرد.",
        "Yes, cargo is shipped to all parts of the country with an equipped fleet (flatbed trailers, edged trailers, double and single) along with valid freight insurance.",
        "نعم، يتم شحن البضائع إلى جميع أنحاء البلاد بأسطول مجهز (مقطورات مسطحة، ذات حواف، مزدوجة ومفردة) مع تأمين شحن ساري المفعول.",
      ),
    },
    {
      q: txt(
        "نحوه ثبت سفارش و پرداخت به چه صورت است؟",
        "How does the order registration and payment process work?",
        "كيف تتم عملية تسجيل الطلب والدفع؟",
      ),
      a: txt(
        "پس از استعلام قیمت و تایید پیش‌فاکتور توسط شما، مبلغ به حساب شرکت واریز شده و فرآیند بارگیری و ارسال به صورت آنی آغاز می‌گردد.",
        "After price inquiry and your approval of the proforma invoice, the amount is transferred to the company's account and the loading and shipping process begins immediately.",
        "بعد الاستعلام عن السعر وموافقتك على الفاتورة المبدئية، يتم تحويل المبلغ إلى حساب الشركة وتبدأ عملية التحميل والشحن فوراً.",
      ),
    },
    {
      q: txt(
        "آیا محصولات شما دارای گواهینامه کیفیت (Certificate) هستند؟",
        "Do your products have quality certificates?",
        "هل تمتلك منتجاتكم شهادات جودة؟",
      ),
      a: txt(
        "تمامی مقاطع فولادی عرضه‌شده، تولید کارخانجات معتبر داخلی بوده و دارای برگ آنالیز و گواهینامه استاندارد ملی می‌باشند که در صورت درخواست خریدار ارائه می‌گردد.",
        "All supplied steel sections are produced by reputable domestic factories and come with analysis sheets and national standard certificates, which are provided upon the buyer's request.",
        "جميع المقاطع الفولاذية المعروضة من إنتاج مصانع محلية معتبرة وتحمل أوراق تحليل وشهادات المعايير الوطنية، والتي تُقدم بناءً على طلب المشتري.",
      ),
    },
  ];

  const brands = [
    txt("ذوب آهن اصفهان", "Zob Ahan Isfahan", "ذوب آهن أصفهان"),
    txt("فولاد مبارکه", "Mobarakeh Steel", "فولاد مبارکه"),
    txt("فولاد خوزستان", "Khouzestan Steel", "فولاد خوزستان"),
    txt("مجتمع فولاد خراسان", "Khorasan Steel Complex", "مجمع فولاد خراسان"),
    txt("ظفر بناب", "Zafar Bonab", "ظفر بناب"),
    txt("فولاد امیرکبیر", "Amirkabir Steel", "فولاد أميركبير"),
    txt("فایکو", "FAICO", "فايكو"),
    txt("آناهیتا گیلان", "Anahita Gilan", "آناهيتا گيلان"),
    txt("کاوه تیکمه‌داش", "Kaveh Tikkmedash", "كاوه تيكمه‌داش"),
    txt("کویر کاشان", "Kavir Kashan", "كوير كاشان"),
    txt("راد همدان", "Rad Hamedan", "راد همدان"),
    txt("فولاد آلیاژی ایران", "Iran Alloy Steel", "فولاد آلياژي إيران"),
  ];

  const getSlugFromKey = (key) => SLUG_MAP[key] || key.replace(/_/g, "-");
  const ArrowIcon = isRTL ? FaArrowLeft : FaArrowRight;

  return (
    <div className="min-h-screen bg-[#f4f7fa] font-sans selection:bg-blue-600 selection:text-white">
      {/* ══════════════════════════════════════════════════
          1) HERO SECTION
      ══════════════════════════════════════════════════ */}
      <HeroSection />

      {/* ══════════════════════════════════════════════════
          2) CATEGORY CARDS — طراحی مطابق سایت آهن ملل
      ══════════════════════════════════════════════════ */}
      <AnimatedSection className="py-16 bg-[#f0f4f8]" id="categories">
        <div className="container mx-auto px-4">
          {/* ── عنوان بالای بخش ── */}
          <div className="text-center mb-12">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-2xl md:text-[32px] font-extrabold text-[#1a3c6e] mb-4"
            >
              {txt(
                "قیمت آهن، قیمت روز آهن آلات آنلاین",
                "Steel Prices, Daily Online Steel Products Pricing",
                "أسعار الحديد، أسعار منتجات الحديد اليومية عبر الإنترنت",
              )}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="text-gray-500 text-[15px] font-medium max-w-xl mx-auto"
            >
              {txt(
                "انتخاب دسته‌بندی مورد نظر برای مشاهده جداول قیمتی، نمودارها و ثبت سفارش",
                "Select the desired category to view price tables, charts and place orders",
                "اختر الفئة المطلوبة لعرض جداول الأسعار والرسوم البيانية وتسجيل الطلبات",
              )}
            </motion.p>
          </div>

          {/* ── Grid کارت‌ها: 4 تایی ── */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 xl:gap-7"
          >
            {filteredHomeCards.map((card, index) => {
              const IconSVG = CategoryIcons[card.iconKey];

              return (
                <motion.div
                  key={index}
                  variants={fadeInUp}
                  custom={index}
                  whileHover={{
                    y: -6,
                    boxShadow: "0 16px 48px rgba(0,0,0,0.1)",
                    transition: { duration: 0.3, ease: "easeOut" },
                  }}
                  className="bg-white rounded-2xl shadow-[0_2px_16px_rgba(0,0,0,0.06)] border border-gray-200/60 flex flex-col group overflow-hidden transition-all duration-300"
                >
                  {/* ── Card Header: عنوان + آیکون SVG (مشابه عکس) ── */}
                  <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <span className="inline-block w-1.5 h-8 rounded-full bg-[#2563eb]"></span>
                      <h3 className="text-[16px] font-extrabold text-[#1a3c6e]">
                        {card.titleLabel}
                      </h3>
                    </div>
                    {/* آیکون SVG سمت چپ (مطابق عکس) */}
                    <div className="opacity-40 group-hover:opacity-60 transition-opacity duration-300">
                      {IconSVG && <IconSVG />}
                    </div>
                  </div>

                  {/* ── Card Body: لیست بولت‌دار ── */}
                  <div className="flex-grow px-5 py-4">
                    <ul className="flex flex-col gap-0.5">
                      {card.items.map((itemKey, idx) => (
                        <li key={idx} className="group/item">
                          <Link
                            to={`/category/${getSlugFromKey(itemKey)}`}
                            className="flex items-center gap-3 py-2 px-2 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                          >
                            <span className="w-[6px] h-[6px] rounded-full bg-gray-300 group-hover/item:bg-[#2563eb] transition-colors duration-200 flex-shrink-0" />
                            <span className="text-[14px] text-gray-600 font-semibold group-hover/item:text-[#1a3c6e] transition-colors duration-200 flex-grow">
                              {t(itemKey)}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* ── Card Footer: لینک مشاهده (بدون دکمه پررنگ، مشابه عکس اصلی) ── */}
                  <div className="px-5 pb-4 pt-1">
                    <Link
                      to={`/category/${getSlugFromKey(card.items[0])}`}
                      className="flex items-center justify-center gap-2 text-[13px] font-bold text-[#2563eb] hover:text-[#1e40af] py-2.5 rounded-xl border border-dashed border-blue-200 hover:border-blue-400 hover:bg-blue-50/50 transition-all duration-200 w-full"
                    >
                      <span>
                        {txt(
                          "مشاهده جزئیات و قیمت",
                          "View Details & Prices",
                          "عرض التفاصيل والأسعار",
                        )}
                      </span>
                      <ArrowIcon size={11} />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </AnimatedSection>

      {/* ══════════════════════════════════════════════════
          3) WHY CHOOSE US
      ══════════════════════════════════════════════════ */}
      <AnimatedSection
        className="py-28 bg-white relative overflow-hidden"
        id="why-us"
      >
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
        <div className="absolute top-1/4 -right-64 w-96 h-96 bg-blue-50 rounded-full blur-3xl opacity-50 pointer-events-none"></div>
        <div className="absolute bottom-1/4 -left-64 w-96 h-96 bg-emerald-50 rounded-full blur-3xl opacity-50 pointer-events-none"></div>

        <div className="container mx-auto px-4 relative z-10">
          <SectionTitle
            title={txt(
              "مزیت رقابتی فولاد پارسین",
              "Parsian Steel Competitive Advantages",
              "المزايا التنافسية لشركة بارسيان للفولاذ",
            )}
            subtitle={txt(
              "چرا بزرگترین پیمانکاران کشور ما را به عنوان تامین‌کننده اصلی خود انتخاب می‌کنند؟",
              "Why do the largest contractors in the country choose us as their main supplier?",
              "لماذا يختارنا أكبر المقاولين في البلاد كمورّد رئيسي لهم؟",
            )}
          />

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 xl:gap-10"
          >
            {whyUsItems.map((item, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                custom={index}
                whileHover={{ y: -8, scale: 1.02 }}
                className="relative p-8 lg:p-10 rounded-[2rem] bg-white border border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] transition-all duration-500 group overflow-hidden"
              >
                <div
                  className={`absolute -top-20 -right-20 w-56 h-56 bg-gradient-to-br ${item.gradient} opacity-0 group-hover:opacity-[0.04] rounded-full blur-3xl transition-opacity duration-700`}
                />
                <div
                  className={`absolute top-0 right-0 w-2 h-full bg-gradient-to-b ${item.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-r-[2rem]`}
                ></div>

                <div
                  className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.gradient} flex items-center justify-center mb-8 shadow-lg shadow-blue-500/20 group-hover:-translate-y-2 transition-transform duration-500`}
                >
                  <item.icon className="text-2xl text-white drop-shadow-md" />
                </div>

                <h3 className="text-xl font-black text-gray-900 mb-4 tracking-tight group-hover:text-blue-800 transition-colors">
                  {item.title}
                </h3>
                <p className="text-gray-500 text-[15px] leading-8 font-medium">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </AnimatedSection>

      {/* ══════════════════════════════════════════════════
          4) STATISTICS COUNTER
      ══════════════════════════════════════════════════ */}
      <AnimatedSection
        className="py-28 bg-[#0a1128] relative overflow-hidden"
        id="stats"
      >
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay"></div>
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-blue-600/30 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-cyan-600/20 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="container mx-auto px-4 relative z-10">
          <SectionTitle
            title={txt(
              "گستره فعالیت در یک نگاه",
              "Our Activity at a Glance",
              "نطاق نشاطنا في لمحة",
            )}
            subtitle={txt(
              "اعداد، راوی داستان موفقیت و اعتماد مشتریان به مجموعه ما هستند",
              "Numbers tell the story of success and customer trust in our company",
              "الأرقام تروي قصة النجاح وثقة العملاء بمجموعتنا",
            )}
            light
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 mt-10">
            <StatCard
              icon={FaHandshake}
              value={3200}
              suffix="+"
              label={txt(
                "پیمانکار و مشتری فعال",
                "Active Contractors & Clients",
                "مقاول وعميل نشط",
              )}
              index={0}
            />
            <StatCard
              icon={FaWarehouse}
              value={85000}
              suffix="t"
              label={txt(
                "تناژ موجودی انبارها",
                "Warehouse Inventory Tonnage",
                "حمولة مخزون المستودعات",
              )}
              index={1}
            />
            <StatCard
              icon={FaTruck}
              value={24000}
              suffix="+"
              label={txt(
                "سفارش موفق ارسال‌شده",
                "Successful Orders Shipped",
                "طلبات ناجحة تم شحنها",
              )}
              index={2}
            />
            <StatCard
              icon={FaChartLine}
              value={15}
              suffix={txt(" سال", " Yrs", " سنة")}
              label={txt(
                "سابقه درخشان در بازار",
                "Brilliant Market Track Record",
                "سجل حافل في السوق",
              )}
              index={3}
            />
          </div>
        </div>
      </AnimatedSection>

      {/* ══════════════════════════════════════════════════
          5) TESTIMONIALS
      ══════════════════════════════════════════════════ */}
      <AnimatedSection
        className="py-28 bg-[#f8fafc] relative"
        id="testimonials"
      >
        <div className="container mx-auto px-4">
          <SectionTitle
            title={txt(
              "صدای مشتریان وفادار",
              "Voice of Our Loyal Customers",
              "صوت عملائنا الأوفياء",
            )}
            subtitle={txt(
              "افتخار ما، رضایت و همراهی طولانی‌مدت بزرگترین فعالان صنعت ساخت‌وساز است",
              "Our pride is the satisfaction and long-term partnership with the largest players in the construction industry",
              "فخرنا هو رضا وشراكة طويلة الأمد مع أكبر الفاعلين في صناعة البناء",
            )}
          />

          <div className="max-w-6xl mx-auto mt-12">
            <Swiper
              modules={[Autoplay, Pagination]}
              spaceBetween={30}
              slidesPerView={1}
              pagination={{ clickable: true, dynamicBullets: true }}
              autoplay={{ delay: 6000, disableOnInteraction: false }}
              breakpoints={{
                768: { slidesPerView: 2 },
                1024: { slidesPerView: 3 },
              }}
              className="pb-20 !px-4"
            >
              {testimonials.map((item, index) => (
                <SwiperSlide key={index} className="h-auto">
                  <motion.div
                    variants={fadeInUp}
                    custom={index}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    className="bg-white p-8 md:p-10 rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.05)] hover:shadow-[0_15px_50px_rgba(30,58,138,0.1)] transition-all duration-500 h-full flex flex-col relative border border-gray-100"
                  >
                    <div className="absolute top-8 left-8">
                      <FaQuoteRight className="text-[40px] text-gray-100" />
                    </div>

                    <div className="flex items-center gap-1.5 mb-6">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <FaStar
                          key={i}
                          className={`text-[15px] ${i < item.rating ? "text-amber-400" : "text-gray-200"}`}
                        />
                      ))}
                    </div>

                    <p className="text-gray-600 text-[15px] leading-8 mb-8 flex-grow font-medium relative z-10">
                      «{item.text}»
                    </p>

                    <div className="flex items-center gap-4 pt-6 border-t border-gray-100">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#1e3a8a] to-blue-500 flex items-center justify-center text-white font-black text-lg flex-shrink-0 shadow-md">
                        {item.avatar}
                      </div>
                      <div>
                        <h4 className="font-black text-gray-900 text-[15px] mb-1">
                          {item.name}
                        </h4>
                        <p className="text-blue-600/80 text-[13px] font-bold">
                          {item.role}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </AnimatedSection>

      {/* ══════════════════════════════════════════════════
          6) BRANDS / PARTNERS
      ══════════════════════════════════════════════════ */}
      <AnimatedSection
        className="py-20 bg-white border-y border-gray-100/80"
        id="brands"
      >
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-lg font-bold text-gray-400 uppercase tracking-widest mb-10">
            {txt(
              "تامین بی‌واسطه از معتبرترین مجتمع‌های فولادی ایران",
              "Direct Supply from the Most معتبر Iranian Steel Complexes",
              "توريد مباشر من أكثر المجمعات الفولاذية الموثوقة في إيران",
            )}
          </h3>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="flex flex-wrap justify-center items-center gap-3 md:gap-4 max-w-5xl mx-auto"
          >
            {brands.map((brand, index) => (
              <motion.div
                key={index}
                variants={fadeInScale}
                custom={index}
                whileHover={{ scale: 1.05, y: -2 }}
                className="bg-gray-50/80 hover:bg-[#1e3a8a] border border-gray-200 hover:border-[#1e3a8a] rounded-2xl px-6 py-4 text-[14px] font-extrabold text-gray-500 hover:text-white transition-all duration-300 cursor-default shadow-sm hover:shadow-lg"
              >
                {brand}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </AnimatedSection>

      {/* ══════════════════════════════════════════════════
          7) CTA BANNER
      ══════════════════════════════════════════════════ */}
      <AnimatedSection className="py-24 px-4 bg-[#f4f7fa]" id="cta">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-[#0f172a] via-[#1e3a8a] to-[#0f172a] p-12 md:p-20 shadow-[0_20px_50px_rgba(30,58,138,0.2)] border border-blue-800/50"
          >
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03]"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/20 rounded-full blur-[100px] pointer-events-none"></div>

            <div className="relative z-10 max-w-4xl mx-auto text-center">
              <motion.h2
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="text-3xl md:text-[42px] font-black text-white mb-6 leading-tight drop-shadow-lg"
              >
                {txt(
                  "برای پروژه خود نیاز به تامین‌کننده مطمئن دارید؟",
                  "Do You Need a Reliable Supplier for Your Project?",
                  "هل تحتاج إلى مورد موثوق لمشروعك؟",
                )}
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="text-blue-100 text-[17px] md:text-[19px] font-medium mb-12 leading-relaxed max-w-2xl mx-auto opacity-90"
              >
                {txt(
                  "کارشناسان فروش ما آماده‌اند تا با ارائه مشاوره‌های تخصصی، بهترین مقاطع فولادی را با رقابتی‌ترین قیمت کف بازار به شما پیشنهاد دهند.",
                  "Our sales experts are ready to provide professional consultation and offer the best steel sections at the most competitive market prices.",
                  "خبراء المبيعات لدينا مستعدون لتقديم استشارات متخصصة واقتراح أفضل المقاطع الفولاذية بأكثر الأسعار تنافسية في السوق.",
                )}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-5"
              >
                <a
                  href="tel:02191001234"
                  className="inline-flex items-center justify-center gap-3 bg-white text-[#1e3a8a] font-black px-10 py-5 rounded-2xl hover:bg-gray-50 transition-all duration-300 shadow-[0_10px_30px_rgba(255,255,255,0.15)] text-[18px] hover:scale-105 group w-full sm:w-auto"
                >
                  <FaPhone className="text-xl group-hover:rotate-12 transition-transform" />
                  <span dir="ltr">021 - 91001234</span>
                </a>

                <Link
                  to="/quote-request"
                  className="inline-flex items-center justify-center gap-3 bg-transparent backdrop-blur-sm border-2 border-white/30 text-white font-bold px-10 py-5 rounded-2xl hover:bg-white/10 hover:border-white transition-all duration-300 text-[16px] w-full sm:w-auto"
                >
                  <FaEnvelope className="text-xl" />
                  <span>
                    {txt(
                      "ثبت درخواست پیش‌فاکتور",
                      "Request a Proforma Invoice",
                      "طلب عرض سعر مبدئي",
                    )}
                  </span>
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </AnimatedSection>

      {/* ══════════════════════════════════════════════════
          8) FAQ
      ══════════════════════════════════════════════════ */}
      <AnimatedSection className="py-24 bg-white" id="faq">
        <div className="container mx-auto px-4">
          <SectionTitle
            title={txt(
              "سوالات پرتکرار",
              "Frequently Asked Questions",
              "الأسئلة الشائعة",
            )}
            subtitle={txt(
              "پاسخ به ابهامات رایج خریداران پیش از ثبت سفارش",
              "Answers to common customer questions before placing an order",
              "إجابات على الأسئلة الشائعة قبل تسجيل الطلب",
            )}
          />

          <div className="max-w-3xl mx-auto bg-white border border-gray-100 rounded-[2rem] shadow-[0_10px_40px_rgba(0,0,0,0.03)] p-6 md:p-10">
            <div className="space-y-2">
              {faqItems.map((item, index) => (
                <FAQItem
                  key={index}
                  question={item.q}
                  answer={item.a}
                  index={index}
                />
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap items-center justify-center gap-8 mt-16 pt-10 border-t border-gray-100"
          >
            {[
              txt(
                "تضمین بازگشت وجه در صورت مغایرت",
                "Money Back Guarantee in Case of Discrepancy",
                "ضمان استرجاع الأموال في حال وجود اختلاف",
              ),
              txt(
                "پشتیبانی پاسخگو ۲۴/۷",
                "24/7 Responsive Support",
                "دعم متاح 24/7",
              ),
              txt(
                "ارسال با ناوگان بیمه‌شده",
                "Delivery with Insured Fleet",
                "توصيل بأسطول مؤمّن",
              ),
              txt(
                "صدور فاکتور رسمی",
                "Official Invoice Issuance",
                "إصدار فاتورة رسمية",
              ),
            ].map((badge, i) => (
              <div
                key={i}
                className="flex items-center gap-2.5 text-[15px] text-gray-500 bg-gray-50 px-5 py-2.5 rounded-full font-bold"
              >
                <FaCheckCircle className="text-emerald-500 text-lg" />
                <span>{badge}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </AnimatedSection>
    </div>
  );
}
