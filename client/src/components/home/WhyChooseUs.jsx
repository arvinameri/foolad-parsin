import React from "react";
import { useLanguage } from "../../context/LanguageContext";
import { Shield, Truck, Award, Headphones } from "lucide-react";

// ویژگی‌ها (در صورت نیاز به داینامیک شدن، این آرایه از API پر می‌شود)
const features = [
  {
    icon: Shield,
    title: "Premium Quality",
    titleFa: "کیفیت برتر",
    titleAr: "جودة ممتازة",
    description:
      "All products are tested and certified to meet international standards including ISO, ASTM, and API specifications.",
    descriptionFa:
      "تمام محصولات تست شده و دارای گواهینامه‌های استانداردهای بین‌المللی شامل ISO، ASTM و API هستند.",
    descriptionAr:
      "جميع المنتجات مختبرة ومعتمدة وفقًا للمعايير الدولية بما في ذلك ISO وASTM وAPI.",
    color: "from-blue-500 to-blue-600",
    bg: "bg-blue-50",
  },
  {
    icon: Truck,
    title: "Global Shipping",
    titleFa: "حمل و نقل جهانی",
    titleAr: "الشحن العالمي",
    description:
      "Reliable logistics network ensuring timely delivery to any destination worldwide with full documentation support.",
    descriptionFa:
      "شبکه لجستیک قابل اعتماد برای تحویل به موقع به هر مقصد در سراسر جهان با پشتیبانی کامل مستندات.",
    descriptionAr:
      "شبكة لوجستية موثوقة تضمن التسليم في الوقت المحدد إلى أي وجهة في جميع أنحاء العالم.",
    color: "from-cyan-500 to-cyan-600",
    bg: "bg-cyan-50",
  },
  {
    icon: Award,
    title: "Certified Excellence",
    titleFa: "تعالی گواهی شده",
    titleAr: "التميز المعتمد",
    description:
      "ISO 9001:2015 certified company with rigorous quality control at every stage of production and export.",
    descriptionFa:
      "شرکت دارای گواهی ISO 9001:2015 با کنترل کیفیت دقیق در هر مرحله از تولید و صادرات.",
    descriptionAr:
      "شركة حاصلة على شهادة ISO 9001:2015 مع رقابة صارمة على الجودة في كل مرحلة.",
    color: "from-emerald-500 to-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    titleFa: "پشتیبانی ۲۴/۷",
    titleAr: "دعم على مدار الساعة",
    description:
      "Dedicated multilingual support team available around the clock to assist with inquiries and orders.",
    descriptionFa:
      "تیم پشتیبانی چندزبانه اختصاصی در تمام ساعات شبانه‌روز برای کمک به سوالات و سفارشات.",
    descriptionAr:
      "فريق دعم متعدد اللغات متاح على مدار الساعة للمساعدة في الاستفسارات والطلبات.",
    color: "from-indigo-500 to-indigo-600",
    bg: "bg-indigo-50",
  },
];

export default function WhyChooseUs() {
  const { t, isRTL, language } = useLanguage();

  // Helper برای دریافت متن متناسب با زبان
  const getLocalizedContent = (item, field) => {
    if (language === "fa") return item[`${field}Fa`] || item[field];
    if (language === "ar") return item[`${field}Ar`] || item[field];
    return item[field];
  };

  return (
    <section className="py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div
          className={`text-center max-w-3xl mx-auto mb-16 animate-in slide-in-from-bottom-4 duration-700 ${isRTL ? "text-right md:text-center" : ""}`}
        >
          <span className="text-[#00A9CE] font-bold text-sm uppercase tracking-wider mb-2 block">
            {t("ourAdvantages") || "Our Advantages"}
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
            {t("whyChooseUs") || "Why Choose Us"}
          </h2>
          <p className="text-slate-600 text-lg leading-relaxed">
            Experience the difference with our commitment to quality,
            reliability, and customer satisfaction across borders.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className={`relative group animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-backwards ${isRTL ? "text-right" : ""}`}
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="bg-slate-50 rounded-3xl p-8 h-full hover:bg-white hover:shadow-2xl transition-all duration-300 border border-transparent hover:border-slate-100 transform hover:-translate-y-2 relative overflow-hidden">
                {/* Decorative Background Blob */}
                <div
                  className={`absolute -top-10 -right-10 w-32 h-32 rounded-full ${feature.bg} opacity-50 group-hover:scale-150 transition-transform duration-500`}
                ></div>

                {/* Icon */}
                <div
                  className={`relative w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 shadow-lg group-hover:rotate-6 transition-transform duration-300`}
                >
                  <feature.icon className="w-8 h-8 text-white" />
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-slate-900 mb-4 relative z-10">
                  {getLocalizedContent(feature, "title")}
                </h3>
                <p className="text-slate-600 leading-relaxed text-sm relative z-10">
                  {getLocalizedContent(feature, "description")}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
