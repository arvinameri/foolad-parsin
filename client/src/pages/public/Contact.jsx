// مسیر فایل: client/src/pages/public/Contact.jsx

import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Building2,
  User,
  Globe,
  MessageSquare,
  FileText,
} from "lucide-react";
import { submitContact } from "../../api/contact";

export default function Contact() {
  const { language, t, dir } = useLanguage();
  const isRTL = dir === "rtl";
  const [searchParams] = useSearchParams();

  const txt = (fa, en, ar) => {
    if (language === "en") return en;
    if (language === "ar") return ar;
    return fa;
  };

  // ==========================================
  // موضوعات درخواست — سه‌زبانه
  // ==========================================
  const subjects = [
    {
      value: "general",
      label: txt("سوالات عمومی", "General Questions", "أسئلة عامة"),
      icon: "💬",
    },
    {
      value: "products",
      label: txt("اطلاعات محصولات", "Product Information", "معلومات المنتجات"),
      icon: "📦",
    },
    {
      value: "quote",
      label: txt(
        "درخواست پیش‌فاکتور / استعلام قیمت",
        "Proforma Invoice / Price Inquiry",
        "طلب فاتورة مبدئية / استعلام سعر",
      ),
      icon: "📋",
    },
    {
      value: "pricing",
      label: txt(
        "مذاکره قیمت و شرایط پرداخت",
        "Price Negotiation & Payment Terms",
        "التفاوض على السعر وشروط الدفع",
      ),
      icon: "💰",
    },
    {
      value: "shipping",
      label: txt(
        "حمل و نقل و لجستیک",
        "Shipping & Logistics",
        "الشحن والخدمات اللوجستية",
      ),
      icon: "🚚",
    },
    {
      value: "partnership",
      label: txt(
        "همکاری تجاری و نمایندگی",
        "Business Partnership & Agency",
        "الشراكة التجارية والتمثيل",
      ),
      icon: "🤝",
    },
    {
      value: "complaint",
      label: txt(
        "شکایات و پیگیری سفارش",
        "Complaints & Order Tracking",
        "الشكاوى ومتابعة الطلبات",
      ),
      icon: "📞",
    },
    {
      value: "technical",
      label: txt(
        "مشاوره فنی و مهندسی",
        "Technical & Engineering Consulting",
        "الاستشارات الفنية والهندسية",
      ),
      icon: "🔧",
    },
    {
      value: "other",
      label: txt("سایر موارد", "Other", "أخرى"),
      icon: "📝",
    },
  ];

  // ==========================================
  // استان‌ها / مناطق — سه‌زبانه
  // ==========================================
  const provinces_fa = [
    "آذربایجان شرقی",
    "آذربایجان غربی",
    "اردبیل",
    "اصفهان",
    "البرز",
    "ایلام",
    "بوشهر",
    "تهران",
    "چهارمحال و بختیاری",
    "خراسان جنوبی",
    "خراسان رضوی",
    "خراسان شمالی",
    "خوزستان",
    "زنجان",
    "سمنان",
    "سیستان و بلوچستان",
    "فارس",
    "قزوین",
    "قم",
    "کردستان",
    "کرمان",
    "کرمانشاه",
    "کهگیلویه و بویراحمد",
    "گلستان",
    "گیلان",
    "لرستان",
    "مازندران",
    "مرکزی",
    "هرمزگان",
    "همدان",
    "یزد",
  ];

  const provinces_en = [
    "East Azerbaijan",
    "West Azerbaijan",
    "Ardabil",
    "Isfahan",
    "Alborz",
    "Ilam",
    "Bushehr",
    "Tehran",
    "Chaharmahal & Bakhtiari",
    "South Khorasan",
    "Razavi Khorasan",
    "North Khorasan",
    "Khuzestan",
    "Zanjan",
    "Semnan",
    "Sistan & Baluchestan",
    "Fars",
    "Qazvin",
    "Qom",
    "Kurdistan",
    "Kerman",
    "Kermanshah",
    "Kohgiluyeh & Boyer-Ahmad",
    "Golestan",
    "Gilan",
    "Lorestan",
    "Mazandaran",
    "Markazi",
    "Hormozgan",
    "Hamedan",
    "Yazd",
  ];

  const provinces_ar = [
    "أذربيجان الشرقية",
    "أذربيجان الغربية",
    "أردبيل",
    "أصفهان",
    "البرز",
    "إيلام",
    "بوشهر",
    "طهران",
    "جهارمحال وبختياري",
    "خراسان الجنوبية",
    "خراسان الرضوية",
    "خراسان الشمالية",
    "خوزستان",
    "زنجان",
    "سمنان",
    "سيستان وبلوشستان",
    "فارس",
    "قزوين",
    "قم",
    "كردستان",
    "كرمان",
    "كرمانشاه",
    "كهكيلويه وبوير أحمد",
    "كلستان",
    "جيلان",
    "لرستان",
    "مازندران",
    "مركزي",
    "هرمزكان",
    "همدان",
    "يزد",
  ];

  const getProvinces = () => {
    if (language === "en") return provinces_en;
    if (language === "ar") return provinces_ar;
    return provinces_fa;
  };

  const outsideIranLabel = txt("خارج از ایران", "Outside Iran", "خارج إيران");

  const provinceSeparatorLabel = txt(
    "── استان‌های ایران ──",
    "── Iran Provinces ──",
    "── محافظات إيران ──",
  );

  // ==========================================
  // اطلاعات تماس شرکت — سه‌زبانه
  // ==========================================
  const contactInfo = [
    {
      icon: Phone,
      title: txt("تلفن تماس", "Phone", "الهاتف"),
      lines: [
        { text: "۰۲۱-۱۲۳۴۵۶۷۸", link: "tel:+982112345678" },
        { text: "۰۲۱-۸۷۶۵۴۳۲۱", link: "tel:+982187654321" },
      ],
      color: "bg-green-50 text-green-600",
    },
    {
      icon: Mail,
      title: txt("پست الکترونیک", "Email", "البريد الإلكتروني"),
      lines: [
        {
          text: "info@fooladparsin.com",
          link: "mailto:info@fooladparsin.com",
        },
        {
          text: "sales@fooladparsin.com",
          link: "mailto:sales@fooladparsin.com",
        },
      ],
      color: "bg-blue-50 text-blue-600",
    },
    {
      icon: MapPin,
      title: txt(
        "آدرس دفتر مرکزی",
        "Head Office Address",
        "عنوان المكتب الرئيسي",
      ),
      lines: [
        {
          text: txt(
            "تهران، خیابان ولیعصر، برج تجارت فولاد، طبقه هشتم، واحد ۴۵",
            "Tehran, Valiasr St., Steel Trade Tower, 8th Floor, Unit 45",
            "طهران، شارع ولي‌عصر، برج تجارة الفولاذ، الطابق الثامن، وحدة ٤٥",
          ),
        },
      ],
      color: "bg-red-50 text-red-500",
    },
    {
      icon: Clock,
      title: txt("ساعات کاری", "Working Hours", "ساعات العمل"),
      lines: [
        {
          text: txt(
            "شنبه تا چهارشنبه: ۸:۰۰ صبح تا ۵:۰۰ عصر",
            "Saturday to Wednesday: 8:00 AM – 5:00 PM",
            "السبت إلى الأربعاء: ٨:٠٠ صباحاً – ٥:٠٠ مساءً",
          ),
        },
        {
          text: txt(
            "پنج‌شنبه‌ها: ۸:۰۰ صبح تا ۱۲:۰۰ ظهر",
            "Thursdays: 8:00 AM – 12:00 PM",
            "الخميس: ٨:٠٠ صباحاً – ١٢:٠٠ ظهراً",
          ),
        },
        {
          text: txt(
            "جمعه و تعطیلات رسمی: تعطیل",
            "Fridays & Public Holidays: Closed",
            "الجمعة والعطل الرسمية: مغلق",
          ),
        },
      ],
      color: "bg-amber-50 text-amber-600",
    },
  ];

  // ==========================================
  // State‌ها
  // ==========================================
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    country: "",
    phone: "",
    subject: "",
    message: "",
  });

  // ==========================================
  // پر کردن خودکار فرم از query params
  // ==========================================
  useEffect(() => {
    const productSubject = searchParams.get("subject");
    const productId = searchParams.get("product_id");
    const productName = searchParams.get("product_name");
    const quantity = searchParams.get("quantity");

    if (productSubject) {
      let autoMessage = "";

      if (productName) {
        autoMessage += txt(
          `درخواست قیمت برای محصول: ${decodeURIComponent(productName)}\n`,
          `Price request for product: ${decodeURIComponent(productName)}\n`,
          `طلب سعر للمنتج: ${decodeURIComponent(productName)}\n`,
        );
      }
      if (productId) {
        autoMessage += txt(
          `کد محصول: ${productId}\n`,
          `Product Code: ${productId}\n`,
          `رمز المنتج: ${productId}\n`,
        );
      }
      if (quantity) {
        autoMessage += txt(
          `مقدار درخواستی: ${quantity} تن\n`,
          `Requested Quantity: ${quantity} tons\n`,
          `الكمية المطلوبة: ${quantity} طن\n`,
        );
      }
      autoMessage += txt(
        `\nتوضیحات تکمیلی:\n`,
        `\nAdditional Details:\n`,
        `\nتفاصيل إضافية:\n`,
      );

      setFormData((prev) => ({
        ...prev,
        subject: "quote",
        message: autoMessage,
      }));
    }
  }, [searchParams, language]);

  // ==========================================
  // مدیریت تغییرات فرم
  // ==========================================
  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  // ==========================================
  // اعتبارسنجی ایمیل
  // ==========================================
  const isValidEmail = (email) => {
    if (!email) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // ==========================================
  // اعتبارسنجی شماره تلفن
  // ==========================================
  const isValidPhone = (phone) => {
    if (!phone) return false;
    const cleaned = phone.replace(/[\s\-()]/g, "");
    return /^\+?\d{10,15}$/.test(cleaned);
  };

  // ==========================================
  // ارسال فرم
  // ==========================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim()) {
      setError(
        txt(
          "لطفاً نام و نام خانوادگی خود را وارد کنید.",
          "Please enter your full name.",
          "يرجى إدخال الاسم الكامل.",
        ),
      );
      return;
    }

    if (formData.name.trim().length < 3) {
      setError(
        txt(
          "نام و نام خانوادگی باید حداقل ۳ کاراکتر باشد.",
          "Full name must be at least 3 characters.",
          "يجب أن يكون الاسم الكامل ٣ أحرف على الأقل.",
        ),
      );
      return;
    }

    if (!isValidPhone(formData.phone)) {
      setError(
        txt(
          "لطفاً یک شماره تلفن معتبر وارد کنید (حداقل ۱۰ رقم). مثال: 09123456789",
          "Please enter a valid phone number (at least 10 digits). Example: 09123456789",
          "يرجى إدخال رقم هاتف صالح (١٠ أرقام على الأقل). مثال: 09123456789",
        ),
      );
      return;
    }

    if (formData.email && !isValidEmail(formData.email)) {
      setError(
        txt(
          "فرمت ایمیل وارد شده صحیح نیست. مثال: name@example.com",
          "Invalid email format. Example: name@example.com",
          "صيغة البريد الإلكتروني غير صحيحة. مثال: name@example.com",
        ),
      );
      return;
    }

    if (!formData.subject) {
      setError(
        txt(
          "لطفاً موضوع درخواست خود را انتخاب کنید.",
          "Please select a subject for your request.",
          "يرجى اختيار موضوع طلبك.",
        ),
      );
      return;
    }

    if (!formData.message.trim()) {
      setError(
        txt(
          "لطفاً متن پیام خود را وارد کنید.",
          "Please enter your message.",
          "يرجى إدخال نص رسالتك.",
        ),
      );
      return;
    }

    if (formData.message.trim().length < 10) {
      setError(
        txt(
          "متن پیام باید حداقل ۱۰ کاراکتر باشد.",
          "Message must be at least 10 characters.",
          "يجب أن يكون نص الرسالة ١٠ أحرف على الأقل.",
        ),
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await submitContact({
        ...formData,
        name: formData.name.trim(),
        message: formData.message.trim(),
        email: formData.email.trim().toLowerCase() || undefined,
        phone: formData.phone.trim(),
        company: formData.company.trim() || undefined,
        country: formData.country || undefined,
      });

      setIsSubmitted(true);
      setFormData({
        name: "",
        email: "",
        company: "",
        country: "",
        phone: "",
        subject: "",
        message: "",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Contact submit error:", err);
      setError(
        err.response?.data?.message ||
          txt(
            "خطا در ارسال پیام. لطفاً اتصال اینترنت خود را بررسی کرده و مجدداً تلاش کنید.",
            "Error sending message. Please check your internet connection and try again.",
            "خطأ في إرسال الرسالة. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.",
          ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==========================================
  // صفحه موفقیت — سه‌زبانه
  // ==========================================
  if (isSubmitted) {
    return (
      <div
        className="min-h-screen bg-slate-50 flex items-center justify-center px-4"
        style={{ fontFamily: "Vazirmatn, sans-serif" }}
      >
        <div className="bg-white rounded-3xl p-10 md:p-14 text-center max-w-lg w-full shadow-2xl border border-slate-100">
          <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
            <CheckCircle2 className="w-12 h-12 text-green-500" />
          </div>

          <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-4">
            {txt(
              "پیام شما با موفقیت ثبت شد!",
              "Your message has been submitted successfully!",
              "تم تسجيل رسالتك بنجاح!",
            )}
          </h2>

          <p className="text-slate-600 mb-4 leading-relaxed text-sm font-medium">
            {txt(
              "از ارتباط شما با فولاد پارسین سپاسگزاریم.",
              "Thank you for contacting Parsian Steel.",
              "شكراً لتواصلكم مع شركة بارسيان للفولاذ.",
            )}
          </p>

          <div
            className={`bg-blue-50 rounded-xl p-5 mb-8 ${isRTL ? "text-right" : "text-left"}`}
          >
            <p className="text-blue-800 text-sm font-medium leading-relaxed">
              {txt(
                "✅ کارشناسان ما پیام شما را دریافت کردند",
                "✅ Our experts have received your message",
                "✅ استلم خبراؤنا رسالتك",
              )}
              <br />
              {txt(
                "⏱️ معمولاً ظرف ۲۴ ساعت کاری با شما تماس خواهند گرفت",
                "⏱️ You will typically be contacted within 24 business hours",
                "⏱️ سيتم التواصل معك عادةً خلال ٢٤ ساعة عمل",
              )}
              <br />
              {txt(
                "📧 در صورت ثبت ایمیل، پاسخ از طریق ایمیل نیز ارسال خواهد شد",
                "📧 If you provided an email, a written response will also be sent",
                "📧 في حال تسجيل بريدك الإلكتروني، سيتم إرسال الرد عبره أيضاً",
              )}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => setIsSubmitted(false)}
              className="flex-1 bg-[#1F4788] hover:bg-[#153466] text-white font-semibold px-6 py-3.5 rounded-xl transition-all shadow-lg text-sm"
            >
              {txt(
                "ارسال پیام جدید",
                "Send a New Message",
                "إرسال رسالة جديدة",
              )}
            </button>
            <a
              href="/"
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-6 py-3.5 rounded-xl transition-all text-center text-sm"
            >
              {txt(
                "بازگشت به صفحه اصلی",
                "Back to Home",
                "العودة إلى الصفحة الرئيسية",
              )}
            </a>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // رندر اصلی صفحه — سه‌زبانه
  // ==========================================
  return (
    <div
      className="min-h-screen bg-slate-50 pb-20"
      style={{ fontFamily: "Vazirmatn, sans-serif" }}
    >
      {/* ========== Header ========== */}
      <div className="bg-gradient-to-bl from-[#1F4788] via-[#1a3d75] to-[#0f2847] py-16 md:py-20 relative overflow-hidden">
        {/* الگوی تزئینی پس‌زمینه */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-40 h-40 border border-white/30 rounded-full"></div>
          <div className="absolute bottom-5 right-20 w-60 h-60 border border-white/20 rounded-full"></div>
          <div className="absolute top-1/2 left-1/3 w-20 h-20 border border-white/20 rounded-full"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-blue-100 text-xs font-medium px-5 py-2 rounded-full mb-6">
            <Mail className="w-4 h-4" />
            {txt(
              "ارتباط مستقیم با تیم فولاد پارسین",
              "Direct Contact with Parsian Steel Team",
              "تواصل مباشر مع فريق بارسيان للفولاذ",
            )}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-4">
            {txt("تماس با ما", "Contact Us", "اتصل بنا")}
          </h1>
          <p className="text-blue-100/90 text-sm md:text-base font-medium max-w-2xl mx-auto leading-relaxed">
            {txt(
              "تیم پشتیبانی، فروش و مشاوره فنی ما آماده پاسخگویی به تمامی سوالات شما هستند",
              "Our support, sales and technical consulting team is ready to answer all your questions",
              "فريق الدعم والمبيعات والاستشارات الفنية لدينا مستعد للإجابة على جميع أسئلتكم",
            )}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-8 relative z-20">
        {/* ========== کارت‌های اطلاعات تماس ========== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {contactInfo.map((info, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-5 shadow-md shadow-slate-200/50 border border-slate-100 hover:shadow-lg hover:border-blue-100 transition-all duration-300 group"
            >
              <div
                className={`w-12 h-12 ${info.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
              >
                <info.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-800 mb-2 text-sm">
                {info.title}
              </h3>
              <div className="space-y-1">
                {info.lines.map((line, j) =>
                  line.link ? (
                    <a
                      key={j}
                      href={line.link}
                      className="block text-slate-600 hover:text-[#1F4788] font-medium text-sm transition-colors"
                      dir={
                        line.link.startsWith("tel:") ||
                        line.link.startsWith("mailto:")
                          ? "ltr"
                          : undefined
                      }
                    >
                      {line.text}
                    </a>
                  ) : (
                    <p
                      key={j}
                      className="text-slate-600 font-medium text-sm leading-relaxed"
                    >
                      {line.text}
                    </p>
                  ),
                )}
              </div>
            </div>
          ))}
        </div>

        {/* ========== فرم تماس ========== */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 md:p-10 shadow-xl shadow-slate-200/40 border border-slate-100">
          {/* عنوان فرم */}
          <div className="mb-8 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-[#1F4788] rounded-xl flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-lg md:text-xl font-bold text-slate-800">
                {txt(
                  "فرم ثبت درخواست",
                  "Request Submission Form",
                  "نموذج تقديم الطلب",
                )}
              </h2>
            </div>
            <p
              className={`text-slate-500 font-medium text-sm ${isRTL ? "mr-[52px]" : "ml-[52px]"}`}
            >
              {txt(
                <>
                  فیلدهای ستاره‌دار (<span className="text-red-500">*</span>)
                  الزامی هستند. ثبت ایمیل به ما امکان ارسال پاسخ مکتوب را
                  می‌دهد.
                </>,
                <>
                  Fields marked with (<span className="text-red-500">*</span>)
                  are required. Providing an email allows us to send a written
                  response.
                </>,
                <>
                  الحقول المميزة بـ (<span className="text-red-500">*</span>)
                  إلزامية. تسجيل البريد الإلكتروني يتيح لنا إرسال رد مكتوب.
                </>,
              )}
            </p>
          </div>

          {/* پیام خطا */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 animate-pulse">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-red-700 font-medium text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* ========== ردیف ۱: نام + تلفن ========== */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* نام */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  <User className="w-4 h-4 text-slate-400" />
                  {txt("نام و نام خانوادگی", "Full Name", "الاسم الكامل")}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#1F4788]/20 focus:border-[#1F4788] transition-all font-medium text-sm placeholder:text-slate-400"
                  placeholder={txt(
                    "مثال: علی محمدی",
                    "e.g. Ali Mohammadi",
                    "مثال: علي محمدي",
                  )}
                  maxLength={100}
                />
              </div>

              {/* تلفن */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  <Phone className="w-4 h-4 text-slate-400" />
                  {txt(
                    "شماره موبایل / تماس",
                    "Mobile / Phone Number",
                    "رقم الجوال / الهاتف",
                  )}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#1F4788]/20 focus:border-[#1F4788] transition-all text-left font-medium text-sm placeholder:text-slate-400"
                  placeholder="0912 345 6789"
                  maxLength={15}
                />
              </div>
            </div>

            {/* ========== ردیف ۲: ایمیل + شرکت ========== */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* ایمیل */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  <Mail className="w-4 h-4 text-slate-400" />
                  {txt("آدرس ایمیل", "Email Address", "البريد الإلكتروني")}
                  <span
                    className={`text-xs text-slate-400 font-normal ${isRTL ? "mr-1" : "ml-1"}`}
                  >
                    {txt(
                      "(برای دریافت پاسخ)",
                      "(to receive a response)",
                      "(لتلقي الرد)",
                    )}
                  </span>
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#1F4788]/20 focus:border-[#1F4788] transition-all text-left font-medium text-sm placeholder:text-slate-400"
                  placeholder="example@email.com"
                />
                <p
                  className={`text-xs text-slate-400 mt-1.5 ${isRTL ? "mr-1" : "ml-1"}`}
                >
                  {txt(
                    "📧 با ثبت ایمیل، پاسخ کارشناسان مستقیماً به ایمیل شما ارسال خواهد شد",
                    "📧 By providing your email, expert responses will be sent directly to your inbox",
                    "📧 بتسجيل بريدك الإلكتروني، سيتم إرسال ردود الخبراء مباشرةً إلى بريدك",
                  )}
                </p>
              </div>

              {/* شرکت */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  {txt(
                    "نام شرکت / سازمان",
                    "Company / Organization",
                    "الشركة / المنظمة",
                  )}
                </label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => handleChange("company", e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#1F4788]/20 focus:border-[#1F4788] transition-all font-medium text-sm placeholder:text-slate-400"
                  placeholder={txt(
                    "نام مجموعه یا شرکت شما",
                    "Your company or organization name",
                    "اسم شركتك أو مؤسستك",
                  )}
                  maxLength={150}
                />
              </div>
            </div>

            {/* ========== ردیف ۳: استان + موضوع ========== */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* استان */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  <Globe className="w-4 h-4 text-slate-400" />
                  {txt(
                    "استان / منطقه",
                    "Province / Region",
                    "المحافظة / المنطقة",
                  )}
                </label>
                <select
                  value={formData.country}
                  onChange={(e) => handleChange("country", e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#1F4788]/20 focus:border-[#1F4788] transition-all font-medium text-sm text-slate-700"
                >
                  <option value="">
                    {txt(
                      "انتخاب استان...",
                      "Select Province...",
                      "اختر المحافظة...",
                    )}
                  </option>

                  <option disabled className="text-slate-400">
                    {provinceSeparatorLabel}
                  </option>

                  {getProvinces().map((province, idx) => (
                    <option key={idx} value={provinces_fa[idx]}>
                      {province}
                    </option>
                  ))}

                  <option disabled className="text-slate-400">
                    ────────────
                  </option>
                  <option value="خارج از ایران">🌍 {outsideIranLabel}</option>
                </select>
              </div>

              {/* موضوع */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  <MessageSquare className="w-4 h-4 text-slate-400" />
                  {txt("موضوع درخواست", "Request Subject", "موضوع الطلب")}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.subject}
                  onChange={(e) => handleChange("subject", e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#1F4788]/20 focus:border-[#1F4788] transition-all font-medium text-sm text-slate-700"
                >
                  <option value="">
                    {txt(
                      "انتخاب موضوع...",
                      "Select Subject...",
                      "اختر الموضوع...",
                    )}
                  </option>
                  {subjects.map((sub) => (
                    <option key={sub.value} value={sub.value}>
                      {sub.icon} {sub.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* ========== متن پیام ========== */}
            <div>
              <label className="flex items-center justify-between text-sm font-semibold text-slate-700 mb-2">
                <span className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-400" />
                  {txt("متن پیام", "Message", "نص الرسالة")}
                  <span className="text-red-500">*</span>
                </span>
                <span className="text-xs text-slate-400 font-normal">
                  {formData.message.length}{" "}
                  {txt("/ ۲۰۰۰ کاراکتر", "/ 2000 chars", "/ ٢٠٠٠ حرف")}
                </span>
              </label>
              <textarea
                value={formData.message}
                onChange={(e) => handleChange("message", e.target.value)}
                rows={6}
                maxLength={2000}
                className="w-full bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#1F4788]/20 focus:border-[#1F4788] transition-all resize-y font-medium text-sm placeholder:text-slate-400 leading-relaxed"
                placeholder={txt(
                  "لطفاً جزئیات درخواست خود را بنویسید...\n\nمثال:\n- نوع محصول مورد نیاز\n- مقدار تقریبی سفارش\n- زمان تحویل مورد نظر\n- هرگونه توضیح تکمیلی",
                  "Please write the details of your request...\n\nExample:\n- Required product type\n- Approximate order quantity\n- Desired delivery time\n- Any additional notes",
                  "يرجى كتابة تفاصيل طلبك...\n\nمثال:\n- نوع المنتج المطلوب\n- الكمية التقريبية للطلب\n- وقت التسليم المطلوب\n- أي ملاحظات إضافية",
                )}
              />
            </div>

            {/* ========== نکته راهنما ========== */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
              <span className="text-amber-500 text-lg flex-shrink-0 mt-0.5">
                💡
              </span>
              <p className="text-amber-800 text-xs font-medium leading-relaxed">
                {txt(
                  "نکته: هرچه جزئیات بیشتری از درخواست خود ارائه دهید (نوع محصول، مقدار، شرایط تحویل و ...)، کارشناسان ما سریع‌تر و دقیق‌تر پاسخگوی شما خواهند بود.",
                  "Tip: The more details you provide about your request (product type, quantity, delivery terms, etc.), the faster and more accurately our experts can respond.",
                  "ملاحظة: كلما قدمت تفاصيل أكثر عن طلبك (نوع المنتج، الكمية، شروط التسليم، إلخ)، كلما كان رد خبرائنا أسرع وأدق.",
                )}
              </p>
            </div>

            {/* ========== دکمه ارسال ========== */}
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full sm:w-auto flex items-center justify-center gap-2.5 text-white font-semibold px-10 py-4 rounded-xl shadow-lg transition-all duration-300 text-sm ${
                  isSubmitting
                    ? "bg-slate-400 cursor-not-allowed"
                    : "bg-[#1F4788] hover:bg-[#153466] hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {txt("در حال ارسال...", "Sending...", "جارٍ الإرسال...")}
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    {txt("ارسال پیام", "Send Message", "إرسال الرسالة")}
                  </>
                )}
              </button>

              <p className="text-xs text-slate-400 font-medium">
                {txt(
                  "🔒 اطلاعات شما محرمانه بوده و صرفاً جهت پاسخگویی استفاده می‌شود.",
                  "🔒 Your information is confidential and used solely for responding to your inquiry.",
                  "🔒 معلوماتك سرية وتُستخدم فقط للرد على استفسارك.",
                )}
              </p>
            </div>
          </form>
        </div>

        {/* ========== CTA پایانی ========== */}
        <div className="mt-12 text-center">
          <div className="bg-white rounded-2xl p-8 shadow-md border border-slate-100 max-w-2xl mx-auto">
            <h3 className="text-base md:text-lg font-bold text-slate-800 mb-3">
              {txt(
                "نیاز به مشاوره فوری دارید؟",
                "Need Urgent Consultation?",
                "هل تحتاج إلى استشارة عاجلة؟",
              )}
            </h3>
            <p className="text-slate-500 text-sm font-medium mb-5 leading-relaxed">
              {txt(
                "کارشناسان فروش ما در ساعات اداری آماده پاسخگویی تلفنی هستند.",
                "Our sales experts are available by phone during business hours.",
                "خبراء المبيعات لدينا متاحون للرد الهاتفي خلال ساعات العمل.",
              )}
            </p>
            <a
              href="tel:+982112345678"
              className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold px-8 py-3.5 rounded-xl transition-all shadow-lg hover:shadow-xl text-sm"
            >
              <Phone className="w-4 h-4" />
              {txt(
                "تماس مستقیم: ۰۲۱-۱۲۳۴۵۶۷۸",
                "Call Now: 021-12345678",
                "اتصل الآن: ٠٢١-١٢٣٤٥٦٧٨",
              )}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
