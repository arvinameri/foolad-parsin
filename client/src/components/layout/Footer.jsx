import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { Phone, MapPin, Mail, ChevronLeft, ChevronRight } from "lucide-react";
import {
  FaTelegramPlane,
  FaInstagram,
  FaLinkedinIn,
  FaTwitter,
} from "react-icons/fa";

export default function Footer() {
  const { t, isRTL, language } = useLanguage();
  const Arrow = isRTL ? ChevronLeft : ChevronRight;

  // ────────────────────────────────────────────
  // تابع کمکی برای ترجمه سه‌زبانه
  // ────────────────────────────────────────────
  const getText = (fa, en, ar) => {
    if (language === "en") return en;
    if (language === "ar") return ar;
    return fa;
  };

  // ────────────────────────────────────────────
  // لینک‌های سریع - ستون محصولات
  // ✅ لینک "آهن" → /category/ipe-beam
  // ✅ "تیرآهن" حذف شد
  // ────────────────────────────────────────────
  const quickLinks1 = [
    {
      name: getText("قیمت آهن", "Iron Price", "سعر الحديد"),
      href: "/category/ipe-beam", // ← تغییر لینک
    },
    {
      name: getText("قیمت میلگرد", "Rebar Price", "سعر حديد التسليح"),
      href: "/category/ribbed-rebar",
    },
    // ❌ تیرآهن حذف شد
    {
      name: getText("قیمت شمش", "Ingot Price", "سعر السبائك"),
      href: "/category/steel-ingot",
    },
    {
      name: getText("قیمت ورق", "Sheet Price", "سعر الصفائح"),
      href: "/category/black-sheet",
    },
    {
      name: getText("قیمت لوله", "Pipe Price", "سعر الأنابيب"),
      href: "/category/industrial-pipe",
    },
    {
      name: getText(
        "قیمت قوطی و پروفیل",
        "Profile Price",
        "سعر البروفيل والعلب",
      ),
      href: "/category/industrial-profile",
    },
    {
      name: getText("محصولات مفتولی", "Wire Products", "المنتجات السلكية"),
      href: "/category/steel-wire",
    },
  ];

  // ────────────────────────────────────────────
  // لینک‌های سریع - ستون راهنما
  // ✅ "قوانین و مقررات" حذف شد
  // ✅ "حریم خصوصی" حذف شد
  // ────────────────────────────────────────────
  const quickLinks2 = [
    {
      name: getText("درباره ما", "About Us", "من نحن"),
      href: "/about",
    },
    {
      name: getText("تماس با ما", "Contact Us", "اتصل بنا"),
      href: "/contact",
    },
    {
      name: getText(
        "دانشنامه و مقالات",
        "Blog & Articles",
        "المدوّنة والمقالات",
      ),
      href: "/blog",
    },
    // ❌ قوانین و مقررات حذف شد
    // ❌ حریم خصوصی حذف شد
    {
      name: getText("سوالات متداول", "FAQ", "الأسئلة الشائعة"),
      href: "/faq",
    },
  ];

  // ────────────────────────────────────────────
  // لینک‌های سئو پایین فوتر (سه‌زبانه)
  // ────────────────────────────────────────────
  const bottomSeoLinks = [
    getText(
      "راهنمای خرید آهن آلات",
      "Guide to Buying Steel Products",
      "دليل شراء منتجات الحديد",
    ),
    getText(
      "انواع مقاطع فولادی و کارخانه‌های آن",
      "Types of Steel Sections & Mills",
      "أنواع المقاطع الفولاذية ومصانعها",
    ),
    getText(
      "علامت اختصاری میلگرد کارخانه‌های ایران",
      "Rebar Abbreviations of Iranian Mills",
      "اختصارات حديد التسليح للمصانع الإيرانية",
    ),
    getText(
      "سایز انواع محصولات فولادی",
      "Sizes of Steel Products",
      "مقاسات المنتجات الفولاذية",
    ),
    getText("جدول وزن آهن آلات", "Steel Weight Table", "جدول أوزان الحديد"),
  ];

  return (
    <footer className="bg-[#1e3a8a] text-white font-sans mt-auto border-t-[6px] border-yellow-400">
      {/* ── Main Footer Area ── */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 ${
            isRTL ? "text-right" : "text-left"
          }`}
        >
          {/* ───── ستون اول: اطلاعات تماس و آدرس ───── */}
          <div className="lg:col-span-4 space-y-8">
            {/* دفتر فروش */}
            <div>
              <h4 className="text-[17px] font-bold mb-4 text-white flex items-center gap-2">
                <MapPin size={18} className="text-yellow-400" />
                {getText("دفتر فروش", "Sales Office", "مكتب المبيعات")}
              </h4>
              <p className="text-blue-100 text-[14.5px] leading-8 font-medium">
                {getText(
                  "تهران، بازار آهن شادآباد، مجتمع تجاری بهاران، بلوک ۲، طبقه اول، واحد ۱۲",
                  "Tehran, Shadabad Iron Market, Baharan Commercial Complex, Block 2, 1st Floor, Unit 12",
                  "طهران، سوق الحديد شاد آباد، مجمع بهاران التجاري، بلوك ٢، الطابق الأول، الوحدة ١٢",
                )}
              </p>
            </div>

            {/* ساعت کاری */}
            <div>
              <h4 className="text-[17px] font-bold mb-4 text-white">
                {getText("ساعت کاری", "Working Hours", "ساعات العمل")}
              </h4>
              <p className="text-blue-100 text-[14px] leading-7 font-medium">
                {language === "en" ? (
                  <>
                    Sat to Wed from 9:00 to 17:00
                    <br />
                    Thursdays from 9:00 to 13:30
                  </>
                ) : language === "ar" ? (
                  <>
                    السبت إلى الأربعاء من ٩:٠٠ إلى ١٧:٠٠
                    <br />
                    الخميس من ٩:٠٠ إلى ١٣:٣٠
                  </>
                ) : (
                  <>
                    شنبه تا چهارشنبه از ساعت ۹ تا ۱۷
                    <br />
                    پنج‌شنبه‌ها از ساعت ۹ تا ۱۳:۳۰
                  </>
                )}
              </p>
            </div>

            {/* شماره تماس */}
            <div>
              <h4 className="text-[17px] font-bold mb-3 text-white">
                {getText("شماره تماس", "Contact Number", "رقم الاتصال")}
              </h4>
              <div className="bg-[#2a49a3] hover:bg-[#3253b3] transition-colors duration-300 rounded-lg p-3.5 flex items-center justify-between border border-blue-600/50 shadow-inner group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="bg-white/10 p-2 rounded-md group-hover:bg-yellow-400 group-hover:text-[#1e3a8a] transition-colors">
                    <Phone
                      size={20}
                      className={isRTL ? "" : "transform -scale-x-100"}
                    />
                  </div>
                </div>
                <a
                  href="tel:02191001234"
                  className="text-xl font-black text-white tracking-widest"
                  dir="ltr"
                >
                  ۰۲۱ - ۹۱۰۰ ۱۲۳۴
                </a>
              </div>
            </div>
          </div>

          {/* ───── ستون دوم: دسترسی سریع محصولات ───── */}
          <div className="lg:col-span-3 lg:pr-8">
            <h4 className="text-[17px] font-bold mb-6 text-white">
              {getText("دسترسی سریع", "Quick Access", "وصول سريع")}
            </h4>
            <ul className="space-y-3.5">
              {quickLinks1.map((link, idx) => (
                <li key={idx}>
                  <Link
                    to={link.href}
                    className="text-blue-100 hover:text-yellow-400 transition-colors flex items-center gap-2 group text-[14px] font-medium"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400 group-hover:bg-yellow-400 transition-colors"></span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ───── ستون سوم: لینک‌های راهنما ───── */}
          <div className="lg:col-span-2">
            <h4 className="text-[17px] font-bold mb-6 text-white">
              {getText(
                "راهنما و پشتیبانی",
                "Help & Support",
                "المساعدة والدعم",
              )}
            </h4>
            <ul className="space-y-3.5">
              {quickLinks2.map((link, idx) => (
                <li key={idx}>
                  <Link
                    to={link.href}
                    className="text-blue-100 hover:text-yellow-400 transition-colors flex items-center gap-2 group text-[14px] font-medium"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400 group-hover:bg-yellow-400 transition-colors"></span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ───── ستون چهارم: شبکه‌های اجتماعی و مجوزها ───── */}
          <div
            className={`lg:col-span-3 flex flex-col ${
              isRTL ? "items-end text-right" : "items-start text-left"
            }`}
          >
            {/* شبکه‌های اجتماعی */}
            <h4 className="text-[16px] font-bold mb-5 text-white">
              {getText(
                "ما را در شبکه های اجتماعی دنبال کنید",
                "Follow us on Social Media",
                "تابعنا على وسائل التواصل الاجتماعي",
              )}
            </h4>
            <div
              className={`flex items-center gap-3 mb-10 ${
                isRTL ? "flex-row-reverse" : ""
              }`}
            >
              <a
                href="#"
                className="w-9 h-9 rounded-md flex items-center justify-center text-yellow-400 hover:text-[#1e3a8a] hover:bg-yellow-400 transition-all duration-300"
              >
                <FaTelegramPlane size={22} />
              </a>
              <a
                href="#"
                className="w-9 h-9 rounded-md flex items-center justify-center text-yellow-400 hover:text-[#1e3a8a] hover:bg-yellow-400 transition-all duration-300"
              >
                <FaInstagram size={22} />
              </a>
              <a
                href="#"
                className="w-9 h-9 rounded-md flex items-center justify-center text-yellow-400 hover:text-[#1e3a8a] hover:bg-yellow-400 transition-all duration-300"
              >
                <FaLinkedinIn size={20} />
              </a>
              <a
                href="#"
                className="w-9 h-9 rounded-md flex items-center justify-center text-yellow-400 hover:text-[#1e3a8a] hover:bg-yellow-400 transition-all duration-300"
              >
                <FaTwitter size={20} />
              </a>
            </div>

            {/* مجوزهای آنلاین */}
            <h4 className="text-[16px] font-bold mb-5 text-white">
              {getText(
                "مجوزهای آنلاین",
                "Online Licenses",
                "التراخيص الإلكترونية",
              )}
            </h4>
            <div
              className={`flex items-center gap-4 ${
                isRTL ? "flex-row-reverse" : ""
              }`}
            >
              {/* Box 1 (e-Namad) */}
              <div className="bg-white rounded-xl p-2 w-20 h-24 flex items-center justify-center shadow-lg hover:-translate-y-1 transition-transform cursor-pointer">
                <img
                  src="https://trustseal.enamad.ir/logo.aspx?id=12345"
                  alt={getText("اینماد", "e-Namad", "علامة الثقة")}
                  className="w-full h-auto opacity-90 hover:opacity-100 grayscale hover:grayscale-0 transition-all"
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.parentElement.innerHTML = `<span class="text-xs text-gray-500 font-bold text-center">${
                      language === "en"
                        ? "Trust Seal"
                        : language === "ar"
                          ? "علامة الثقة"
                          : "نماد اعتماد"
                    }</span>`;
                  }}
                />
              </div>
              {/* Box 2 (Samandehi) */}
              <div className="bg-white rounded-xl p-2 w-20 h-24 flex items-center justify-center shadow-lg hover:-translate-y-1 transition-transform cursor-pointer">
                <img
                  src="https://logo.samandehi.ir/logo.aspx?id=12345"
                  alt={getText("ساماندهی", "Samandehi", "شهادة التسجيل")}
                  className="w-full h-auto opacity-90 hover:opacity-100 grayscale hover:grayscale-0 transition-all"
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.parentElement.innerHTML = `<span class="text-xs text-gray-500 font-bold text-center">${
                      language === "en"
                        ? "Registration Seal"
                        : language === "ar"
                          ? "شهادة التسجيل"
                          : "نشان ملی ثبت"
                    }</span>`;
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── SEO Links Bar ── */}
      <div className="border-t border-blue-800/60 bg-[#1a3278]">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px] font-medium text-blue-200">
            {bottomSeoLinks.map((link, idx) => (
              <li
                key={idx}
                className="flex items-center gap-2 hover:text-yellow-400 cursor-pointer transition-colors"
              >
                <Arrow size={12} className="text-blue-400" />
                {link}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── Bottom Copyright Bar ── */}
      <div className="bg-[#12245a]">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-blue-300">
          <p className="font-medium text-center sm:text-right w-full">
            {getText(
              "تمامی حقوق این وبسایت برای شرکت فولاد تجارت پارسین محفوظ می باشد.",
              "All rights reserved for Foolad Tejarat Parsin Company.",
              "جميع حقوق هذا الموقع محفوظة لشركة فولاد تجارت بارسين.",
            )}
          </p>
          <p className="text-[11px] text-blue-400/60 whitespace-nowrap">
            Designed by Foolad Team
          </p>
        </div>
      </div>
    </footer>
  );
}
