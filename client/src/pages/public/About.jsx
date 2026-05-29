import React from "react";
import { Link } from "react-router-dom";
import {
  Target,
  Heart,
  Lightbulb,
  TrendingUp,
  Award,
  Globe,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

const About = () => {
  const { language, dir } = useLanguage();
  const isRTL = dir === "rtl";

  const txt = (fa, en, ar) => {
    if (language === "en") return en;
    if (language === "ar") return ar;
    return fa;
  };

  const values = [
    {
      icon: Target,
      title: txt("ماموریت ما", "Our Mission", "مهمتنا"),
      description: txt(
        "تامین و صادرات محصولات فولادی با بالاترین استاندارد کیفی و ارائه خدمات بی‌نقص به بازارهای داخلی و جهانی.",
        "Supplying and exporting steel products with the highest quality standards and providing impeccable services to domestic and global markets.",
        "توريد وتصدير المنتجات الفولاذية بأعلى معايير الجودة وتقديم خدمات لا تشوبها شائبة للأسواق المحلية والعالمية.",
      ),
    },
    {
      icon: Lightbulb,
      title: txt("چشم‌انداز", "Our Vision", "رؤيتنا"),
      description: txt(
        "تبدیل شدن به معتبرترین صادرکننده فولاد در خاورمیانه با تکیه بر نوآوری، قابلیت اطمینان و توسعه پایدار.",
        "Becoming the most reputable steel exporter in the Middle East, relying on innovation, reliability and sustainable development.",
        "أن نصبح أكثر مصدّري الفولاذ موثوقية في الشرق الأوسط بالاعتماد على الابتكار والموثوقية والتنمية المستدامة.",
      ),
    },
    {
      icon: Heart,
      title: txt("ارزش‌های سازمانی", "Core Values", "القيم المؤسسية"),
      description: txt(
        "کیفیت محوری، تعهد به مشتری، شفافیت، حفظ محیط زیست و ارتقاء مستمر فرآیندها اصول بنیادین ما هستند.",
        "Quality-centricity, customer commitment, transparency, environmental preservation and continuous process improvement are our fundamental principles.",
        "التركيز على الجودة، والالتزام تجاه العميل، والشفافية، والحفاظ على البيئة، والتحسين المستمر للعمليات هي مبادئنا الأساسية.",
      ),
    },
  ];

  const timeline = [
    {
      year: txt("۱۳۸۴", "2005", "٢٠٠٥"),
      title: txt("تاسیس شرکت", "Company Establishment", "تأسيس الشركة"),
      desc: txt(
        "آغاز فعالیت با هدف تامین و صادرات تخصصی محصولات فولادی.",
        "Commenced operations with the goal of specialized supply and export of steel products.",
        "بدء النشاط بهدف التوريد والتصدير المتخصص للمنتجات الفولاذية.",
      ),
    },
    {
      year: txt("۱۳۸۹", "2010", "٢٠١٠"),
      title: txt("استاندارد ایزو", "ISO Certification", "شهادة الآيزو"),
      desc: txt(
        "دریافت گواهینامه ISO 9001:2015 در مدیریت کیفیت جامع.",
        "Obtained ISO 9001:2015 certification in total quality management.",
        "الحصول على شهادة ISO 9001:2015 في إدارة الجودة الشاملة.",
      ),
    },
    {
      year: txt("۱۳۹۴", "2015", "٢٠١٥"),
      title: txt("توسعه بازار", "Market Expansion", "توسيع السوق"),
      desc: txt(
        "گسترش چشمگیر صادرات به بازارهای هدف در خاورمیانه و آسیا.",
        "Significant expansion of exports to target markets in the Middle East and Asia.",
        "توسع ملحوظ في الصادرات إلى الأسواق المستهدفة في الشرق الأوسط وآسيا.",
      ),
    },
    {
      year: txt("۱۳۹۸", "2019", "٢٠١٩"),
      title: txt("ارتقاء فناوری", "Technology Upgrade", "تطوير التكنولوجيا"),
      desc: txt(
        "سرمایه‌گذاری استراتژیک در سیستم‌های لجستیک و تامین مدرن.",
        "Strategic investment in modern logistics and supply chain systems.",
        "استثمار استراتيجي في أنظمة اللوجستيات والتوريد الحديثة.",
      ),
    },
    {
      year: txt("۱۴۰۲", "2023", "٢٠٢٣"),
      title: txt("افتخارات ملی", "National Honors", "الأوسمة الوطنية"),
      desc: txt(
        "انتخاب به عنوان صادرکننده نمونه و برتر در صنعت فولاد کشور.",
        "Selected as the exemplary and top exporter in the national steel industry.",
        "اختيارنا كمصدّر نموذجي ومتميز في صناعة الفولاذ الوطنية.",
      ),
    },
  ];

  const stats = [
    {
      value: txt("+۱۸", "+18", "+١٨"),
      label: txt(
        "سال سابقه درخشان",
        "Years of Brilliant Track Record",
        "سنة من السجل الحافل",
      ),
    },
    {
      value: txt("+۵۰", "+50", "+٥٠"),
      label: txt(
        "هزار تن صادرات سالانه",
        "Thousand Tons Annual Exports",
        "ألف طن صادرات سنوية",
      ),
    },
    {
      value: txt("+۱۵", "+15", "+١٥"),
      label: txt(
        "کشور مقصد صادراتی",
        "Export Destination Countries",
        "دولة وجهة للتصدير",
      ),
    },
    {
      value: txt("۱۰۰٪", "100%", "١٠٠٪"),
      label: txt(
        "تضمین کیفیت محصولات",
        "Product Quality Guarantee",
        "ضمان جودة المنتجات",
      ),
    },
  ];

  const team = [
    {
      name: txt("دکتر احمد نجفی", "Dr. Ahmad Najafi", "د. أحمد نجفي"),
      role: txt(
        "مدیرعامل و عضو هیئت مدیره",
        "CEO & Board Member",
        "المدير العام وعضو مجلس الإدارة",
      ),
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
    },
    {
      name: txt("مهندس سارا هاشمی", "Eng. Sara Hashemi", "المهندسة سارا هاشمي"),
      role: txt(
        "مدیر ارشد عملیات (COO)",
        "Chief Operating Officer (COO)",
        "مديرة العمليات التنفيذية (COO)",
      ),
      image:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80",
    },
    {
      name: txt("محمدصادق رضایی", "Mohammad Sadeq Rezaei", "محمد صادق رضائي"),
      role: txt(
        "مدیر توسعه بازار و فروش",
        "Market Development & Sales Manager",
        "مدير تطوير السوق والمبيعات",
      ),
      image:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80",
    },
  ];

  return (
    <div
      className="min-h-screen bg-slate-50"
      style={{ fontFamily: "Vazirmatn, sans-serif" }}
    >
      {/* Hero */}
      <div className="bg-[#1F4788] py-16 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 relative z-10 text-center">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-4">
            {txt(
              "درباره فولاد پارسین",
              "About Parsian Steel",
              "حول شركة بارسيان للفولاذ",
            )}
          </h1>
          <p className="text-base text-blue-100 max-w-3xl mx-auto leading-relaxed">
            {txt(
              "پیشرو در تامین و صادرات محصولات فولادی ممتاز؛ نماد اعتماد و کیفیت در بازارهای جهانی از سال ۱۳۸۴",
              "A pioneer in supplying and exporting premium steel products; a symbol of trust and quality in global markets since 2005",
              "رائدة في توريد وتصدير منتجات الفولاذ الممتازة؛ رمز الثقة والجودة في الأسواق العالمية منذ عام ٢٠٠٥",
            )}
          </p>
        </div>
      </div>

      {/* Intro */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="absolute inset-0 bg-blue-100 transform translate-x-3 translate-y-3 rounded-2xl -z-10"></div>
            <img
              src="https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=800&q=80"
              alt={txt("تولید فولاد", "Steel Production", "إنتاج الفولاذ")}
              className="rounded-2xl shadow-lg w-full h-[360px] object-cover"
            />
          </div>
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#1F4788] font-semibold text-xs mb-4">
              <Globe className="w-3.5 h-3.5" />
              {txt("گستره جهانی", "Global Reach", "نطاق عالمي")}
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-4 leading-snug">
              {txt(
                "کیفیت بی‌نظیر فولاد، گستره‌ای به وسعت جهان",
                "Unmatched Steel Quality, a Reach as Wide as the World",
                "جودة فولاذ لا مثيل لها، بامتداد يصل إلى العالم",
              )}
            </h2>
            <p className="text-slate-600 text-sm leading-7 mb-4 text-justify">
              {txt(
                "نزدیک به دو دهه است که با افتخار در خط مقدم تامین و صادرات فولاد ایستاده‌ایم. محصولات ما به بیش از ۱۵ کشور جهان صادر شده و پایه‌ای مستحکم برای صنایع مختلف از ساختمان‌سازی تا خودروسازی فراهم کرده است.",
                "For nearly two decades, we have proudly stood at the forefront of steel supply and export. Our products have been exported to more than 15 countries worldwide, providing a solid foundation for various industries from construction to automotive.",
                "منذ ما يقارب عقدين من الزمن، نقف بكل فخر في طليعة توريد وتصدير الفولاذ. تم تصدير منتجاتنا إلى أكثر من ١٥ دولة حول العالم، مما وفر أساساً متيناً لمختلف الصناعات من البناء إلى صناعة السيارات.",
              )}
            </p>
            <p className="text-slate-600 text-sm leading-7 text-justify">
              {txt(
                "ما با تلفیق تخصص اصیل مهندسی و فناوری‌های نوین، متعهدیم محصولاتی را به دست مشتریان برسانیم که نه تنها استانداردهای سخت‌گیرانه بین‌المللی را دارا هستند، بلکه فراتر از انتظارات ظاهر می‌شوند.",
                "By combining genuine engineering expertise with modern technologies, we are committed to delivering products to our customers that not only meet stringent international standards but exceed expectations.",
                "من خلال الجمع بين الخبرة الهندسية الأصيلة والتقنيات الحديثة، نلتزم بتقديم منتجات لعملائنا لا تستوفي المعايير الدولية الصارمة فحسب، بل تتجاوز التوقعات.",
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-xl md:text-2xl font-bold text-slate-800">
              {txt(
                "ارکان سازمانی ما",
                "Our Organizational Pillars",
                "أركان مؤسستنا",
              )}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {values.map((item) => (
              <div
                key={item.title}
                className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-center group"
              >
                <div className="w-14 h-14 rounded-xl bg-blue-50 group-hover:bg-[#1F4788] transition-colors flex items-center justify-center mx-auto mb-5">
                  <item.icon className="w-7 h-7 text-[#1F4788] group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-3">
                  {item.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gradient-to-l from-[#1F4788] to-[#153466]">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <div key={i} className="text-center">
              <h3 className="text-3xl md:text-4xl font-bold text-white mb-2">
                {stat.value}
              </h3>
              <p className="text-blue-200 text-sm font-medium">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Timeline */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-2">
              {txt(
                "مسیر رشد و تعالی",
                "Our Path of Growth & Excellence",
                "مسيرة النمو والتميز",
              )}
            </h2>
            <p className="text-slate-500 text-sm">
              {txt(
                "نقاط عطفی که داستان موفقیت ما را ساختند",
                "Milestones that shaped our success story",
                "محطات بارزة صنعت قصة نجاحنا",
              )}
            </p>
          </div>
          <div className="relative border-s-2 border-slate-100 ms-4 md:ms-0 md:border-s-0">
            <div className="hidden md:block absolute start-1/2 -translate-x-1/2 w-0.5 h-full bg-slate-100"></div>
            <div className="space-y-10">
              {timeline.map((item, index) => (
                <div
                  key={index}
                  className="relative flex flex-col md:flex-row items-center"
                >
                  <div
                    className={`flex-1 md:w-1/2 ${index % 2 === 0 ? "md:pe-10 md:text-end" : "md:ps-10 md:order-2 text-start"} ps-8 md:ps-0 w-full`}
                  >
                    <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 inline-block w-full hover:shadow-md transition-shadow">
                      <span className="text-[#1F4788] font-bold text-lg block mb-1">
                        {item.year}
                      </span>
                      <h3 className="text-slate-800 font-semibold text-base mb-1">
                        {item.title}
                      </h3>
                      <p className="text-slate-600 text-sm leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <div className="absolute start-[-9px] md:start-1/2 md:-translate-x-1/2 w-4 h-4 rounded-full bg-white border-[3px] border-[#1F4788]"></div>
                  <div
                    className={`flex-1 md:w-1/2 ${index % 2 === 0 ? "md:order-2" : ""}`}
                  ></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-12">
            {txt(
              "مدیران ارشد مجموعه",
              "Senior Management Team",
              "فريق الإدارة العليا",
            )}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {team.map((member) => (
              <div
                key={member.name}
                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all border border-slate-100 group"
              >
                <div className="h-72 overflow-hidden">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-bold text-base text-slate-800 mb-1">
                    {member.name}
                  </h3>
                  <p className="text-[#1F4788] font-medium text-sm">
                    {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-[#112445] text-center px-4">
        <h2 className="text-xl md:text-2xl font-bold text-white mb-4">
          {txt(
            "آماده شروع همکاری هستید؟",
            "Ready to Start a Partnership?",
            "هل أنتم مستعدون لبدء التعاون؟",
          )}
        </h2>
        <p className="text-blue-100 text-sm mb-8 max-w-2xl mx-auto leading-relaxed">
          {txt(
            "برای دریافت مشاوره تخصصی، استعلام قیمت روز یا طرح هرگونه سوال تجاری، تیم فروش ما مشتاقانه آماده پاسخگویی به شماست.",
            "For professional consultation, daily price inquiries or any business questions, our sales team is eagerly ready to assist you.",
            "للحصول على استشارة متخصصة، أو الاستعلام عن الأسعار اليومية، أو طرح أي سؤال تجاري، فريق المبيعات لدينا مستعد بكل حماس للرد عليكم.",
          )}
        </p>
        <Link
          to="/contact"
          className="inline-block bg-white text-[#112445] hover:bg-slate-100 font-semibold text-sm px-8 py-3 rounded-lg transition-all shadow-lg"
        >
          {txt(
            "ارتباط با واحد فروش",
            "Contact the Sales Department",
            "التواصل مع قسم المبيعات",
          )}
        </Link>
      </section>
    </div>
  );
};

export default About;
