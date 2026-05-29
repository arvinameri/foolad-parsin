// client/src/pages/public/FAQ.jsx
import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import {
  Search,
  X,
  ChevronDown,
  HelpCircle,
  Phone,
  MessageCircle,
  CheckCircle2,
  ShieldCheck,
  Truck,
  FileText,
  Globe,
  DollarSign,
  Package,
  Building2,
  ClipboardList,
} from "lucide-react";

/* ══════════════════════════════════════════════════
   AccordionItem — کامپوننت جداگانه و بهینه
   ══════════════════════════════════════════════════ */
const AccordionItem = React.memo(({ item, isOpen, onToggle, lang }) => {
  const bodyRef = useRef(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (bodyRef.current) {
      setHeight(isOpen ? bodyRef.current.scrollHeight : 0);
    }
  }, [isOpen]);

  const Icon = item.icon;

  return (
    <div
      className={`mb-4 rounded-2xl border transition-all duration-300 ${
        isOpen
          ? "border-[#1F4788]/30 bg-white shadow-lg shadow-[#1F4788]/5"
          : "border-gray-200 bg-white hover:border-[#1F4788]/20 hover:shadow-md"
      }`}
    >
      {/* هدر */}
      <button
        onClick={() => onToggle(item.id)}
        className="flex w-full items-center gap-4 px-6 py-5 text-start"
      >
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-300 ${
            isOpen
              ? "bg-[#1F4788] text-white"
              : "bg-[#1F4788]/10 text-[#1F4788]"
          }`}
        >
          <Icon size={20} />
        </span>

        <span
          className={`flex-1 text-base font-semibold leading-relaxed transition-colors md:text-lg ${
            isOpen ? "text-[#1F4788]" : "text-gray-800"
          }`}
        >
          {item.question}
        </span>

        <ChevronDown
          size={20}
          className={`shrink-0 text-gray-400 transition-transform duration-300 ${
            isOpen ? "rotate-180 text-[#1F4788]" : ""
          }`}
        />
      </button>

      {/* بدنه */}
      <div
        ref={bodyRef}
        style={{ maxHeight: height }}
        className="overflow-hidden transition-all duration-500 ease-in-out"
      >
        <div className="px-6 pb-6">
          <div className="mb-3 h-px w-full bg-gradient-to-l from-transparent via-[#1F4788]/20 to-transparent" />

          <p className="leading-8 text-gray-600 md:text-[15px]">
            {item.answer}
          </p>

          {/* بولت‌ها */}
          {item.bullets && item.bullets.length > 0 && (
            <ul className="mt-4 space-y-2">
              {item.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2 text-gray-600">
                  <CheckCircle2
                    size={18}
                    className="mt-1 shrink-0 text-emerald-500"
                  />
                  <span className="leading-7 md:text-[15px]">{b}</span>
                </li>
              ))}
            </ul>
          )}

          {/* لینک‌ها */}
          {item.links && item.links.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-3">
              {item.links.map((l, i) => (
                <Link
                  key={i}
                  to={l.href}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1F4788]/5 px-4 py-2 text-sm font-medium text-[#1F4788] transition-colors hover:bg-[#1F4788]/10"
                >
                  {l.label}
                  {lang === "ar" || lang === "fa" ? (
                    <ChevronDown size={14} className="rotate-90" />
                  ) : (
                    <ChevronDown size={14} className="-rotate-90" />
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

AccordionItem.displayName = "AccordionItem";

/* ══════════════════════════════════════════════════
   FAQ — کامپوننت اصلی
   ══════════════════════════════════════════════════ */
export default function FAQ() {
  const { language: lang } = useLanguage();

  const txt = useCallback(
    (fa, en, ar) => {
      if (lang === "fa") return fa;
      if (lang === "en") return en;
      return ar;
    },
    [lang],
  );

  // ══════════════════════════════════════════════════
  //  دسته‌بندی‌ها
  // ══════════════════════════════════════════════════
  const categories = useMemo(
    () => [
      {
        key: "all",
        label: txt("همه", "All", "الكل"),
        icon: HelpCircle,
      },
      {
        key: "general",
        label: txt("عمومی", "General", "عام"),
        icon: Building2,
      },
      {
        key: "products",
        label: txt("محصولات", "Products", "المنتجات"),
        icon: Package,
      },
      {
        key: "pricing",
        label: txt("قیمت‌گذاری", "Pricing", "التسعير"),
        icon: DollarSign,
      },
      {
        key: "shipping",
        label: txt("حمل‌ونقل", "Shipping", "الشحن"),
        icon: Truck,
      },
      {
        key: "quality",
        label: txt("کیفیت", "Quality", "الجودة"),
        icon: ShieldCheck,
      },
      {
        key: "orders",
        label: txt("سفارشات", "Orders", "الطلبات"),
        icon: ClipboardList,
      },
      {
        key: "export",
        label: txt("صادرات", "Export", "التصدير"),
        icon: Globe,
      },
    ],
    [txt],
  );

  // ══════════════════════════════════════════════════
  //  داده‌های FAQ — ۲۳ سؤال جامع
  // ══════════════════════════════════════════════════
  const faqData = useMemo(
    () => [
      // ─── عمومی ───
      {
        id: 1,
        category: "general",
        icon: Building2,
        question: txt(
          "فولاد پارسین چه شرکتی است؟",
          "What kind of company is Parsian Steel?",
          "ما هي شركة بارسيان للفولاذ؟",
        ),
        answer: txt(
          "فولاد پارسین یکی از شرکت‌های پیشرو در زمینه تأمین و توزیع انواع محصولات فولادی در ایران است. این مجموعه با بیش از یک دهه تجربه فعالیت در صنعت فولاد، خدمات خود را به صورت عمده و خرده به صنایع مختلف ساختمانی، صنعتی و زیربنایی ارائه می‌دهد. دفتر مرکزی ما در تهران واقع شده و با شبکه گسترده انبارها و نمایندگی‌ها در سراسر کشور، آمادگی ارائه خدمات سریع و قابل اتکا را داریم.",
          "Parsian Steel is a leading company in supplying and distributing various steel products in Iran. With over a decade of experience in the steel industry, we provide wholesale and retail services to various construction, industrial and infrastructure sectors. Our headquarters is in Tehran and with an extensive network of warehouses and representatives nationwide, we are ready to provide fast and reliable services.",
          "بارسيان للفولاذ هي شركة رائدة في توريد وتوزيع منتجات الفولاذ المختلفة في إيران. مع أكثر من عقد من الخبرة في صناعة الفولاذ، نقدم خدمات الجملة والتجزئة لمختلف قطاعات البناء والصناعة والبنية التحتية. يقع مقرنا الرئيسي في طهران ومع شبكة واسعة من المستودعات والوكلاء في جميع أنحاء البلاد، نحن مستعدون لتقديم خدمات سريعة وموثوقة.",
        ),
        links: [
          {
            href: "/about",
            label: txt("درباره ما", "About Us", "من نحن"),
          },
        ],
      },
      {
        id: 2,
        category: "general",
        icon: Building2,
        question: txt(
          "ساعات کاری فولاد پارسین چگونه است؟",
          "What are Parsian Steel's working hours?",
          "ما هي ساعات عمل بارسيان للفولاذ؟",
        ),
        answer: txt(
          "دفتر مرکزی فولاد پارسین از شنبه تا چهارشنبه از ساعت ۸:۳۰ صبح تا ۵:۰۰ عصر و پنجشنبه‌ها از ساعت ۸:۳۰ تا ۱۳:۰۰ فعال است. بخش فروش تلفنی و آنلاین ما در تمام ایام هفته به جز روزهای تعطیل رسمی پاسخ‌گو می‌باشد. همچنین امکان ثبت سفارش از طریق وب‌سایت به صورت ۲۴ ساعته فراهم است.",
          "Parsian Steel's headquarters operates Saturday through Wednesday from 8:30 AM to 5:00 PM and Thursdays from 8:30 AM to 1:00 PM. Our telephone and online sales department is available every day of the week except official holidays. You can also place orders through our website 24/7.",
          "يعمل المقر الرئيسي لبارسيان للفولاذ من السبت إلى الأربعاء من الساعة ٨:٣٠ صباحاً حتى ٥:٠٠ مساءً والخميس من ٨:٣٠ صباحاً حتى ١:٠٠ ظهراً. قسم المبيعات الهاتفية والإلكترونية متاح كل أيام الأسبوع ما عدا العطل الرسمية. كما يمكنكم تقديم الطلبات عبر الموقع على مدار الساعة.",
        ),
      },
      {
        id: 3,
        category: "general",
        icon: Building2,
        question: txt(
          "آیا فولاد پارسین نمایندگی در شهرستان‌ها دارد؟",
          "Does Parsian Steel have branches in other cities?",
          "هل لدى بارسيان للفولاذ فروع في مدن أخرى؟",
        ),
        answer: txt(
          "بله، فولاد پارسین دارای شبکه گسترده‌ای از نمایندگی‌ها و انبارهای منطقه‌ای در شهرهای اصلی ایران از جمله اصفهان، تبریز، مشهد، شیراز، اهواز و بندرعباس است. هر نمایندگی مجهز به انبار محلی بوده و خدمات مشاوره، فروش و ارسال سریع ارائه می‌دهد.",
          "Yes, Parsian Steel has an extensive network of representatives and regional warehouses in major Iranian cities including Isfahan, Tabriz, Mashhad, Shiraz, Ahvaz and Bandar Abbas. Each branch is equipped with local warehousing and provides consulting, sales and fast delivery services.",
          "نعم، لدى بارسيان للفولاذ شبكة واسعة من الوكلاء والمستودعات الإقليمية في المدن الإيرانية الرئيسية مثل أصفهان وتبريز ومشهد وشيراز والأهواز وبندر عباس. كل فرع مجهز بمستودع محلي ويقدم خدمات الاستشارة والبيع والتوصيل السريع.",
        ),
        links: [
          {
            href: "/contact",
            label: txt("تماس با ما", "Contact Us", "اتصل بنا"),
          },
        ],
      },

      // ─── محصولات ───
      {
        id: 4,
        category: "products",
        icon: Package,
        question: txt(
          "فولاد پارسین چه محصولاتی عرضه می‌کند؟",
          "What products does Parsian Steel offer?",
          "ما هي المنتجات التي تقدمها بارسيان للفولاذ؟",
        ),
        answer: txt(
          "فولاد پارسین مجموعه کاملی از محصولات فولادی را عرضه می‌کند که شامل تمامی مقاطع مورد نیاز صنایع ساختمانی، صنعتی و زیربنایی می‌شود. تمامی محصولات مستقیماً از کارخانه‌های معتبر داخلی تأمین می‌گردد.",
          "Parsian Steel offers a complete range of steel products covering all sections required for construction, industrial and infrastructure sectors. All products are sourced directly from reputable domestic factories.",
          "تقدم بارسيان للفولاذ مجموعة كاملة من المنتجات الفولاذية التي تشمل جميع المقاطع المطلوبة لقطاعات البناء والصناعة والبنية التحتية. يتم توفير جميع المنتجات مباشرة من المصانع المحلية المعتمدة.",
        ),
        bullets: [
          txt(
            "میلگرد آجدار (A2, A3, A4)",
            "Rebar (A2, A3, A4)",
            "حديد التسليح (A2, A3, A4)",
          ),
          txt("تیرآهن (IPE)", "I-Beam (IPE)", "الكمرات الحديدية (IPE)"),
          txt("نبشی و ناودانی", "Angle & Channel", "الزوايا والقنوات"),
          txt(
            "ورق فولادی (سیاه، گالوانیزه، رنگی)",
            "Steel Sheet (Black, Galvanized, Color)",
            "الصفائح الفولاذية (أسود، مجلفن، ملون)",
          ),
          txt(
            "لوله‌های فولادی (مانیسمان، درز‌دار)",
            "Steel Pipes (Seamless, Welded)",
            "الأنابيب الفولاذية (بدون درز، ملحومة)",
          ),
          txt(
            "پروفیل ساختمانی و صنعتی",
            "Construction & Industrial Profiles",
            "البروفيلات الإنشائية والصناعية",
          ),
          txt(
            "مفتول و سیم فولادی",
            "Steel Wire & Wire Rod",
            "الأسلاك الفولاذية",
          ),
          txt(
            "توری مش و رابیتس",
            "Welded Mesh & Expanded Metal",
            "الشبك الملحوم والمعدن الممدد",
          ),
        ],
        links: [
          {
            href: "/products",
            label: txt("مشاهده محصولات", "View Products", "عرض المنتجات"),
          },
        ],
      },
      {
        id: 5,
        category: "products",
        icon: Package,
        question: txt(
          "محصولات از چه کارخانه‌هایی تأمین می‌شوند؟",
          "From which factories are products sourced?",
          "من أي مصانع يتم توريد المنتجات؟",
        ),
        answer: txt(
          "فولاد پارسین با تمامی کارخانه‌های بزرگ و معتبر فولادسازی ایران همکاری مستقیم دارد و محصولات را بدون واسطه از خط تولید کارخانه‌ها تأمین می‌کند.",
          "Parsian Steel collaborates directly with all major and reputable Iranian steel manufacturers and sources products directly from factory production lines.",
          "تتعاون بارسيان للفولاذ مباشرة مع جميع مصانع الفولاذ الكبرى والمعتمدة في إيران وتوفر المنتجات مباشرة من خطوط الإنتاج.",
        ),
        bullets: [
          txt("ذوب آهن اصفهان", "Esfahan Steel Company", "شركة أصفهان للفولاذ"),
          txt(
            "فولاد مبارکه اصفهان",
            "Mobarakeh Steel Company",
            "شركة مباركة للفولاذ",
          ),
          txt(
            "فولاد خوزستان",
            "Khouzestan Steel Company",
            "شركة خوزستان للفولاذ",
          ),
          txt(
            "گروه ملی صنعتی فولاد ایران",
            "National Iranian Steel Industrial Group",
            "المجموعة الوطنية الصناعية الإيرانية للفولاذ",
          ),
          txt(
            "فولاد کاوه (تیکمه‌داش، جنوب)",
            "Kaveh Steel (South & Tikmedash)",
            "فولاذ كاوه (الجنوب وتيكمه‌داش)",
          ),
          txt("نورد کوثر اهواز", "Kosar Rolling Ahvaz", "نورد كوثر الأهواز"),
          txt("فولاد آریان و صدرا", "Arian & Sadra Steel", "فولاذ آريان وصدرا"),
        ],
      },
      {
        id: 6,
        category: "products",
        icon: Package,
        question: txt(
          "آیا امکان سفارش محصولات با ابعاد خاص وجود دارد؟",
          "Is it possible to order products with custom dimensions?",
          "هل يمكن طلب منتجات بأبعاد مخصصة؟",
        ),
        answer: txt(
          "بله، فولاد پارسین با همکاری کارخانه‌های تولیدکننده، امکان تولید و تأمین محصولات فولادی با ابعاد و مشخصات سفارشی را فراهم می‌کند. سفارشات خاص شامل برش به اندازه دلخواه، تغییر ضخامت ورق و تولید پروفیل با ابعاد غیر استاندارد می‌شود. حداقل تناژ سفارش اختصاصی بسته به نوع محصول متفاوت بوده و معمولاً از ۲۰ تن به بالاست.",
          "Yes, in collaboration with manufacturing plants, Parsian Steel can produce and supply steel products with custom dimensions and specifications. Special orders include cutting to desired sizes, sheet thickness changes and non-standard profile dimensions. Minimum tonnage for custom orders varies by product type and typically starts from 20 tons.",
          "نعم، بالتعاون مع المصانع المنتجة، يمكن لبارسيان للفولاذ إنتاج وتوفير منتجات فولاذية بأبعاد ومواصفات مخصصة. تشمل الطلبات الخاصة القص بالأبعاد المطلوبة وتغيير سمك الصفائح وإنتاج بروفيلات بأبعاد غير قياسية. الحد الأدنى لطلبات التخصيص يختلف حسب نوع المنتج ويبدأ عادة من ٢٠ طن.",
        ),
      },

      // ─── قیمت‌گذاری ───
      {
        id: 7,
        category: "pricing",
        icon: DollarSign,
        question: txt(
          "قیمت محصولات فولادی چگونه تعیین می‌شود؟",
          "How are steel product prices determined?",
          "كيف يتم تحديد أسعار المنتجات الفولاذية؟",
        ),
        answer: txt(
          "قیمت محصولات فولادی بر اساس عوامل متعدد شامل نرخ بورس کالای ایران، قیمت شمش فولاد، نرخ ارز، هزینه‌های حمل‌ونقل و عرضه و تقاضای بازار تعیین می‌شود. فولاد پارسین روزانه قیمت‌های خود را به‌روزرسانی می‌کند تا مشتریان همواره به نرخ‌های لحظه‌ای دسترسی داشته باشند.",
          "Steel product prices are determined based on multiple factors including Iran Mercantile Exchange rates, steel billet prices, currency exchange rates, transportation costs and market supply and demand. Parsian Steel updates its prices daily to ensure customers always have access to real-time rates.",
          "يتم تحديد أسعار المنتجات الفولاذية بناءً على عوامل متعددة تشمل أسعار بورصة السلع الإيرانية وأسعار المواد الخام ومعدلات صرف العملات وتكاليف النقل والعرض والطلب في السوق. تقوم بارسيان للفولاذ بتحديث أسعارها يومياً.",
        ),
        links: [
          {
            href: "/prices/rebar",
            label: txt("جدول قیمت‌ها", "Price Table", "جدول الأسعار"),
          },
        ],
      },
      {
        id: 8,
        category: "pricing",
        icon: DollarSign,
        question: txt(
          "آیا قیمت‌های وب‌سایت قابل اتکا هستند؟",
          "Are the website prices reliable?",
          "هل أسعار الموقع موثوقة؟",
        ),
        answer: txt(
          "بله، تیم ما قیمت‌ها را به صورت روزانه و بر اساس آخرین نرخ بازار و بورس کالا به‌روزرسانی می‌کند. با این حال، به دلیل نوسانات شدید بازار فولاد ایران، ممکن است تفاوت جزئی بین قیمت وب‌سایت و قیمت نهایی فاکتور وجود داشته باشد. برای دریافت قیمت دقیق و قطعی، با کارشناسان فروش تماس بگیرید.",
          "Yes, our team updates prices daily based on the latest market rates. However, due to volatile Iranian steel market fluctuations, there may be slight differences between website prices and final invoice amounts. For exact and firm pricing, please contact our sales experts.",
          "نعم، يقوم فريقنا بتحديث الأسعار يومياً بناءً على أحدث أسعار السوق. ومع ذلك، نظراً لتقلبات سوق الفولاذ الإيراني، قد يكون هناك فرق طفيف بين أسعار الموقع ومبالغ الفاتورة النهائية. للحصول على أسعار دقيقة، يرجى الاتصال بخبراء المبيعات.",
        ),
      },
      {
        id: 9,
        category: "pricing",
        icon: DollarSign,
        question: txt(
          "آیا برای خرید عمده تخفیف ارائه می‌شود؟",
          "Are there discounts for bulk purchases?",
          "هل هناك خصومات للمشتريات بالجملة؟",
        ),
        answer: txt(
          "بله، فولاد پارسین تخفیف‌های ویژه‌ای را برای سفارشات عمده ارائه می‌دهد. میزان تخفیف به حجم سفارش، نوع محصول و شرایط پرداخت بستگی دارد. همچنین مشتریان دائمی و پروژه‌های بزرگ ساختمانی و عمرانی از شرایط اعتباری و قیمت ویژه برخوردار می‌شوند. برای دریافت استعلام قیمت ویژه، با واحد فروش عمده تماس حاصل فرمایید.",
          "Yes, Parsian Steel offers special discounts for bulk orders. The discount amount depends on order volume, product type and payment terms. Regular customers and large construction projects also benefit from credit terms and special pricing. For a special price quotation, please contact our wholesale department.",
          "نعم، تقدم بارسيان للفولاذ خصومات خاصة للطلبات بالجملة. يعتمد مقدار الخصم على حجم الطلب ونوع المنتج وشروط الدفع. كما يستفيد العملاء المنتظمون ومشاريع البناء الكبيرة من شروط ائتمانية وأسعار خاصة. للحصول على عرض سعر خاص، يرجى الاتصال بقسم البيع بالجملة.",
        ),
        links: [
          {
            href: "/contact?subject=quote",
            label: txt(
              "درخواست استعلام قیمت",
              "Request Quote",
              "طلب عرض أسعار",
            ),
          },
        ],
      },

      // ─── حمل‌ونقل ───
      {
        id: 10,
        category: "shipping",
        icon: Truck,
        question: txt(
          "آیا فولاد پارسین خدمات ارسال به سراسر کشور دارد؟",
          "Does Parsian Steel offer nationwide delivery?",
          "هل تقدم بارسيان للفولاذ خدمات التوصيل لجميع أنحاء البلاد؟",
        ),
        answer: txt(
          "بله، فولاد پارسین با بهره‌گیری از ناوگان حمل‌ونقل گسترده و همکاری با شرکت‌های باربری معتبر، خدمات ارسال محصولات فولادی را به تمام نقاط ایران ارائه می‌دهد. محموله‌ها با انواع تریلر، کامیون و کامیونت ارسال شده و کد پیگیری باربری در اختیار مشتری قرار می‌گیرد.",
          "Yes, Parsian Steel, utilizing an extensive transportation fleet and cooperation with reputable freight companies, offers steel product delivery services to all parts of Iran. Shipments are sent via various trailers, trucks and vans, and freight tracking codes are provided to customers.",
          "نعم، تقدم بارسيان للفولاذ خدمات توصيل المنتجات الفولاذية إلى جميع أنحاء إيران باستخدام أسطول نقل واسع والتعاون مع شركات الشحن المعتمدة. يتم إرسال الشحنات عبر مقطورات وشاحنات مختلفة ويتم تزويد العملاء برمز تتبع الشحن.",
        ),
        bullets: [
          txt(
            "ارسال با تریلر (۲۰ تا ۲۵ تن)",
            "Trailer shipment (20-25 tons)",
            "الشحن بمقطورة (٢٠-٢٥ طن)",
          ),
          txt(
            "ارسال با کامیون (۶ تا ۱۵ تن)",
            "Truck shipment (6-15 tons)",
            "الشحن بشاحنة (٦-١٥ طن)",
          ),
          txt(
            "ارسال با کامیونت (۱ تا ۵ تن)",
            "Van shipment (1-5 tons)",
            "الشحن بشاحنة صغيرة (١-٥ طن)",
          ),
          txt(
            "امکان تحویل درب کارخانه یا درب مقصد",
            "Factory-gate or destination delivery",
            "التسليم من المصنع أو إلى الوجهة",
          ),
        ],
      },
      {
        id: 11,
        category: "shipping",
        icon: Truck,
        question: txt(
          "هزینه حمل‌ونقل چگونه محاسبه می‌شود؟",
          "How are shipping costs calculated?",
          "كيف يتم حساب تكاليف الشحن؟",
        ),
        answer: txt(
          "هزینه حمل‌ونقل بر اساس وزن محموله، مبدأ بارگیری (کارخانه یا انبار)، مقصد تحویل و نوع وسیله نقلیه محاسبه می‌شود. نرخ‌های باربری مطابق با تعرفه سازمان راهداری و حمل‌ونقل جاده‌ای و بر اساس تن‌-کیلومتر تعیین می‌گردد. برای سفارشات بالای ۲۰ تن، تخفیف ویژه حمل اعمال می‌شود.",
          "Shipping costs are calculated based on cargo weight, loading origin (factory or warehouse), delivery destination and vehicle type. Freight rates follow the Road Maintenance and Transportation Organization tariffs based on ton-kilometer. Special shipping discounts apply for orders above 20 tons.",
          "يتم حساب تكاليف الشحن بناءً على وزن الشحنة ومصدر التحميل (المصنع أو المستودع) ووجهة التسليم ونوع المركبة. تتبع أسعار الشحن تعريفات منظمة النقل البري على أساس الطن-كيلومتر. تُطبق خصومات شحن خاصة للطلبات التي تزيد عن ٢٠ طن.",
        ),
      },
      {
        id: 12,
        category: "shipping",
        icon: Truck,
        question: txt(
          "مدت زمان تحویل سفارشات چقدر است؟",
          "What is the delivery time for orders?",
          "ما هو وقت تسليم الطلبات؟",
        ),
        answer: txt(
          "مدت زمان تحویل بسته به نوع محصول و موجودی انبار متفاوت است. محصولات موجود در انبار تهران ظرف ۲۴ تا ۴۸ ساعت بارگیری و ارسال می‌شوند. برای محصولاتی که مستقیماً از کارخانه تأمین می‌شوند، زمان تحویل بین ۳ تا ۷ روز کاری خواهد بود. سفارشات خاص و تولیدی ممکن است ۱۰ تا ۲۰ روز کاری زمان ببرد.",
          "Delivery time varies depending on product type and warehouse availability. Products available in Tehran warehouse are loaded and shipped within 24-48 hours. For products sourced directly from factories, delivery takes 3-7 business days. Special and custom production orders may take 10-20 business days.",
          "يختلف وقت التسليم حسب نوع المنتج والتوفر في المستودع. المنتجات المتوفرة في مستودع طهران يتم تحميلها وشحنها خلال ٢٤-٤٨ ساعة. للمنتجات من المصنع مباشرة، يستغرق التسليم من ٣ إلى ٧ أيام عمل. الطلبات الخاصة قد تستغرق من ١٠ إلى ٢٠ يوم عمل.",
        ),
        bullets: [
          txt(
            "موجود انبار تهران: ۲۴ تا ۴۸ ساعت",
            "Tehran warehouse stock: 24-48 hours",
            "مخزون مستودع طهران: ٢٤-٤٨ ساعة",
          ),
          txt(
            "تأمین از کارخانه: ۳ تا ۷ روز کاری",
            "Factory sourced: 3-7 business days",
            "من المصنع: ٣-٧ أيام عمل",
          ),
          txt(
            "سفارشات خاص: ۱۰ تا ۲۰ روز کاری",
            "Custom orders: 10-20 business days",
            "الطلبات المخصصة: ١٠-٢٠ يوم عمل",
          ),
        ],
      },

      // ─── کیفیت ───
      {
        id: 13,
        category: "quality",
        icon: ShieldCheck,
        question: txt(
          "آیا محصولات فولاد پارسین دارای استاندارد و گواهینامه کیفیت هستند؟",
          "Do Parsian Steel products have quality standards and certificates?",
          "هل تمتلك منتجات بارسيان للفولاذ معايير وشهادات جودة؟",
        ),
        answer: txt(
          "بله، تمامی محصولات عرضه شده توسط فولاد پارسین دارای گواهی‌نامه‌های معتبر کیفی هستند. هر محصول همراه با MTC (گواهی آنالیز کارخانه) عرضه می‌شود که مشخصات شیمیایی و مکانیکی فولاد را تأیید می‌کند.",
          "Yes, all products supplied by Parsian Steel hold valid quality certificates. Each product comes with an MTC (Mill Test Certificate) confirming the chemical and mechanical specifications of the steel.",
          "نعم، جميع المنتجات التي توفرها بارسيان للفولاذ تحمل شهادات جودة معتمدة. كل منتج يأتي مع شهادة اختبار المصنع (MTC) التي تؤكد المواصفات الكيميائية والميكانيكية للفولاذ.",
        ),
        bullets: [
          txt(
            "استاندارد ملی ایران (ISIRI)",
            "Iran National Standard (ISIRI)",
            "المعيار الوطني الإيراني (ISIRI)",
          ),
          txt(
            "استاندارد ASTM بین‌المللی",
            "ASTM International Standard",
            "المعيار الدولي ASTM",
          ),
          txt(
            "استاندارد DIN اروپا",
            "DIN European Standard",
            "المعيار الأوروبي DIN",
          ),
          txt(
            "گواهی آنالیز کارخانه (MTC)",
            "Mill Test Certificate (MTC)",
            "شهادة اختبار المصنع (MTC)",
          ),
          txt(
            "استاندارد EN اتحادیه اروپا",
            "EN European Union Standard",
            "معيار الاتحاد الأوروبي EN",
          ),
        ],
      },
      {
        id: 14,
        category: "quality",
        icon: ShieldCheck,
        question: txt(
          "آیا امکان بازدید از انبار و بازرسی محصولات وجود دارد؟",
          "Is it possible to visit the warehouse and inspect products?",
          "هل يمكن زيارة المستودع وفحص المنتجات؟",
        ),
        answer: txt(
          "بله، مشتریان گرامی می‌توانند با هماهنگی قبلی از انبارهای فولاد پارسین بازدید و محصولات را قبل از خرید بازرسی کنند. همچنین امکان ارسال نماینده بازرسی جهت کنترل کیفیت و وزن‌کشی محموله قبل از بارگیری فراهم است. تیم کنترل کیفیت ما در تمامی مراحل از دریافت تا ارسال بر کیفیت محصولات نظارت دارد.",
          "Yes, valued customers can visit Parsian Steel warehouses with prior coordination and inspect products before purchase. It's also possible to send an inspection representative for quality control and weighing before loading. Our quality control team supervises product quality at all stages from receipt to dispatch.",
          "نعم، يمكن للعملاء الكرام زيارة مستودعات بارسيان للفولاذ بالتنسيق المسبق وفحص المنتجات قبل الشراء. كما يمكن إرسال ممثل فحص لمراقبة الجودة والوزن قبل التحميل. يشرف فريق مراقبة الجودة لدينا على جودة المنتجات في جميع المراحل.",
        ),
      },
      {
        id: 15,
        category: "quality",
        icon: ShieldCheck,
        question: txt(
          "اگر محصول دریافتی مشکل کیفی داشته باشد چه اقدامی انجام می‌شود؟",
          "What happens if the received product has a quality issue?",
          "ماذا يحدث إذا كان المنتج المستلم به مشكلة في الجودة؟",
        ),
        answer: txt(
          "فولاد پارسین ضمانت کیفیت کامل ارائه می‌دهد. در صورتی که محصول دریافتی مطابق با مشخصات ذکر شده در فاکتور و MTC نباشد، مشتری حق مرجوعی یا تعویض کالا را دارد. گزارش مغایرت باید ظرف ۴۸ ساعت پس از دریافت محموله به واحد پشتیبانی اعلام شود. تیم بازرسی ما پس از بررسی، اقدام لازم را انجام خواهد داد.",
          "Parsian Steel provides a full quality guarantee. If the received product does not match the specifications stated in the invoice and MTC, the customer has the right to return or exchange the goods. Discrepancy reports must be submitted to the support department within 48 hours of receiving the shipment. Our inspection team will take necessary action after review.",
          "تقدم بارسيان للفولاذ ضمان جودة كاملاً. إذا لم يتطابق المنتج المستلم مع المواصفات المذكورة في الفاتورة وشهادة MTC، يحق للعميل إرجاع أو استبدال البضاعة. يجب تقديم تقرير المخالفة إلى قسم الدعم خلال ٤٨ ساعة من استلام الشحنة. سيتخذ فريق الفحص الإجراء اللازم بعد المراجعة.",
        ),
      },

      // ─── سفارشات ───
      {
        id: 16,
        category: "orders",
        icon: FileText,
        question: txt(
          "حداقل میزان سفارش چقدر است؟",
          "What is the minimum order quantity?",
          "ما هو الحد الأدنى لكمية الطلب؟",
        ),
        answer: txt(
          "حداقل میزان سفارش بسته به نوع محصول متفاوت است. برای اکثر محصولات فولادی مانند میلگرد و تیرآهن، حداقل سفارش یک بندیل (تقریباً ۲ تا ۳ تن) می‌باشد. برای ورق‌های فولادی حداقل سفارش یک برگ ورق است. در سفارشات آنلاین از طریق وب‌سایت نیز همین شرایط اعمال می‌شود.",
          "The minimum order quantity varies by product type. For most steel products like rebar and I-beams, the minimum order is one bundle (approximately 2-3 tons). For steel sheets, the minimum is one sheet. The same conditions apply for online orders through our website.",
          "يختلف الحد الأدنى لكمية الطلب حسب نوع المنتج. لمعظم المنتجات الفولاذية مثل حديد التسليح والكمرات، الحد الأدنى حزمة واحدة (حوالي ٢-٣ طن). للصفائح الفولاذية، الحد الأدنى ورقة واحدة. تنطبق نفس الشروط على الطلبات عبر الإنترنت.",
        ),
        bullets: [
          txt(
            "میلگرد: یک بندیل (≈ ۲ تن)",
            "Rebar: 1 bundle (≈ 2 tons)",
            "حديد التسليح: حزمة واحدة (≈ ٢ طن)",
          ),
          txt(
            "تیرآهن: یک شاخه به بالا",
            "I-Beam: 1 piece minimum",
            "الكمرات: قطعة واحدة كحد أدنى",
          ),
          txt(
            "ورق: یک برگ به بالا",
            "Sheet: 1 piece minimum",
            "الصفائح: ورقة واحدة كحد أدنى",
          ),
          txt(
            "پروفیل: یک بندیل (≈ ۱ تن)",
            "Profile: 1 bundle (≈ 1 ton)",
            "البروفيل: حزمة واحدة (≈ ١ طن)",
          ),
        ],
      },
      {
        id: 17,
        category: "orders",
        icon: FileText,
        question: txt(
          "فرآیند ثبت سفارش چگونه است؟",
          "What is the order placement process?",
          "ما هي عملية تقديم الطلب؟",
        ),
        answer: txt(
          "فرآیند ثبت سفارش در فولاد پارسین ساده و شفاف طراحی شده است. شما می‌توانید از طریق تماس تلفنی، واتساپ، فرم تماس وب‌سایت یا مراجعه حضوری سفارش خود را ثبت کنید.",
          "The order placement process at Parsian Steel is designed to be simple and transparent. You can place your order through phone call, WhatsApp, website contact form or in-person visit.",
          "تم تصميم عملية تقديم الطلب في بارسيان للفولاذ لتكون بسيطة وشفافة. يمكنكم تقديم طلبكم عبر الهاتف أو واتساب أو نموذج الاتصال بالموقع أو الزيارة الشخصية.",
        ),
        bullets: [
          txt(
            "۱. تماس یا ارسال درخواست از طریق وب‌سایت / واتساپ",
            "1. Contact or submit a request via website / WhatsApp",
            "١. الاتصال أو تقديم طلب عبر الموقع / واتساب",
          ),
          txt(
            "۲. دریافت پیش‌فاکتور با قیمت روز",
            "2. Receive a proforma invoice with current pricing",
            "٢. استلام فاتورة مبدئية بالسعر الحالي",
          ),
          txt(
            "۳. تایید و پرداخت مبلغ پیش‌فاکتور",
            "3. Confirmation and payment of the proforma invoice",
            "٣. تأكيد ودفع الفاتورة المبدئية",
          ),
          txt(
            "۴. صدور فاکتور رسمی و هماهنگی بارگیری",
            "4. Issuance of official invoice and loading coordination",
            "٤. إصدار الفاتورة الرسمية وتنسيق التحميل",
          ),
          txt(
            "۵. ارسال محموله و اعلام کد پیگیری باربری",
            "5. Shipment dispatch and freight tracking code notification",
            "٥. إرسال الشحنة وإعلام رمز تتبع الشحن",
          ),
          txt(
            "۶. تحویل در مقصد و تأیید نهایی مشتری",
            "6. Delivery at destination and final customer confirmation",
            "٦. التسليم في الوجهة والتأكيد النهائي من العميل",
          ),
        ],
      },
      {
        id: 18,
        category: "orders",
        icon: FileText,
        question: txt(
          "آیا امکان لغو یا تغییر سفارش وجود دارد؟",
          "Is it possible to cancel or modify an order?",
          "هل يمكن إلغاء أو تعديل الطلب؟",
        ),
        answer: txt(
          "بله، تا قبل از مرحله بارگیری امکان لغو یا تغییر سفارش وجود دارد. پس از بارگیری محموله از کارخانه، امکان لغو وجود ندارد اما تغییر مقصد ارسال قابل بررسی است. در صورت لغو سفارشات خاص و سفارشی، ممکن است هزینه‌هایی کسر گردد. توصیه می‌شود قبل از تایید نهایی، تمامی مشخصات سفارش را به دقت بررسی فرمایید.",
          "Yes, cancellation or modification is possible before the loading stage. After loading from the factory, cancellation is not possible but changing the delivery destination can be reviewed. For cancellation of special and custom orders, some fees may be deducted. We recommend carefully reviewing all order specifications before final confirmation.",
          "نعم، يمكن الإلغاء أو التعديل قبل مرحلة التحميل. بعد التحميل من المصنع، لا يمكن الإلغاء ولكن يمكن مراجعة تغيير وجهة التسليم. لإلغاء الطلبات الخاصة والمخصصة، قد يتم خصم بعض الرسوم. نوصي بمراجعة جميع مواصفات الطلب بعناية قبل التأكيد النهائي.",
        ),
      },

      // ─── صادرات ───
      {
        id: 19,
        category: "export",
        icon: Globe,
        question: txt(
          "آیا فولاد پارسین خدمات صادراتی ارائه می‌دهد؟",
          "Does Parsian Steel offer export services?",
          "هل تقدم بارسيان للفولاذ خدمات التصدير؟",
        ),
        answer: txt(
          "بله، صادرات یکی از محورهای اصلی فعالیت فولاد پارسین است. ما با سابقه صادرات به بیش از ۱۵ کشور در منطقه خاورمیانه، آسیای مرکزی، آفریقا و CIS، آمادگی کامل برای صادرات انواع محصولات فولادی را داریم. تیم بازرگانی بین‌المللی ما تمامی مراحل از گشایش اعتبار تا حمل و ترخیص را مدیریت می‌کند.",
          "Yes, export is one of the main pillars of Parsian Steel's activities. With a track record of exporting to over 15 countries in the Middle East, Central Asia, Africa and CIS regions, we are fully prepared to export all types of steel products. Our international trade team manages all stages from letter of credit opening to shipping and customs clearance.",
          "نعم، التصدير هو أحد المحاور الرئيسية لأنشطة بارسيان للفولاذ. بسجل حافل في التصدير إلى أكثر من ١٥ دولة في الشرق الأوسط وآسيا الوسطى وأفريقيا ومنطقة رابطة الدول المستقلة، نحن مستعدون تماماً لتصدير جميع أنواع المنتجات الفولاذية. يدير فريق التجارة الدولية لدينا جميع المراحل من فتح الاعتماد إلى الشحن والتخليص الجمركي.",
        ),
        bullets: [
          txt(
            "صادرات به کشورهای عراق، افغانستان، ترکمنستان، آذربایجان و ...",
            "Export to Iraq, Afghanistan, Turkmenistan, Azerbaijan, etc.",
            "التصدير إلى العراق وأفغانستان وتركمانستان وأذربيجان وغيرها",
          ),
          txt(
            "پشتیبانی از اینکوترمز: FOB، CFR، CIF، CPT",
            "Incoterms support: FOB, CFR, CIF, CPT",
            "دعم شروط التجارة الدولية: FOB، CFR، CIF، CPT",
          ),
          txt(
            "تهیه اسناد صادراتی کامل",
            "Complete export documentation preparation",
            "إعداد وثائق التصدير الكاملة",
          ),
          txt(
            "حمل دریایی، زمینی و ریلی",
            "Sea, land and rail transportation",
            "النقل البحري والبري والسككي",
          ),
        ],
      },
      {
        id: 20,
        category: "export",
        icon: Globe,
        question: txt(
          "صادرات به کدام کشورها انجام می‌شود؟",
          "To which countries do you export?",
          "إلى أي دول تقومون بالتصدير؟",
        ),
        answer: txt(
          "فولاد پارسین سابقه صادرات موفق به کشورهای متعدد در سه قاره آسیا، آفریقا و اروپا را دارد. بازارهای هدف اصلی ما شامل کشورهای همسایه و کشورهای در حال توسعه با تقاضای بالای فولاد هستند.",
          "Parsian Steel has a successful export track record to multiple countries across three continents: Asia, Africa and Europe. Our main target markets include neighboring countries and developing nations with high steel demand.",
          "لدى بارسيان للفولاذ سجل تصدير ناجح إلى دول متعددة عبر ثلاث قارات: آسيا وأفريقيا وأوروبا. تشمل أسواقنا المستهدفة الرئيسية الدول المجاورة والدول النامية ذات الطلب العالي على الفولاذ.",
        ),
        bullets: [
          txt("عراق 🇮🇶", "Iraq 🇮🇶", "العراق 🇮🇶"),
          txt("افغانستان 🇦🇫", "Afghanistan 🇦🇫", "أفغانستان 🇦🇫"),
          txt("ترکمنستان 🇹🇲", "Turkmenistan 🇹🇲", "تركمانستان 🇹🇲"),
          txt("آذربایجان 🇦🇿", "Azerbaijan 🇦🇿", "أذربيجان 🇦🇿"),
          txt("گرجستان 🇬🇪", "Georgia 🇬🇪", "جورجيا 🇬🇪"),
          txt("ارمنستان 🇦🇲", "Armenia 🇦🇲", "أرمينيا 🇦🇲"),
          txt(
            "عمان 🇴🇲 و امارات 🇦🇪",
            "Oman 🇴🇲 & UAE 🇦🇪",
            "عمان 🇴🇲 والإمارات 🇦🇪",
          ),
          txt(
            "کشورهای آفریقایی: کنیا، تانزانیا و غنا",
            "African countries: Kenya, Tanzania and Ghana",
            "الدول الأفريقية: كينيا وتنزانيا وغانا",
          ),
        ],
      },
      {
        id: 21,
        category: "export",
        icon: Globe,
        question: txt(
          "مدارک و اسناد لازم برای صادرات کدامند؟",
          "What documents are required for export?",
          "ما هي المستندات المطلوبة للتصدير؟",
        ),
        answer: txt(
          "برای صادرات محصولات فولادی، تهیه مجموعه‌ای از اسناد رسمی و استاندارد مورد نیاز است. تیم بازرگانی بین‌المللی فولاد پارسین تمامی مدارک لازم را تهیه و ارائه می‌کند تا روند صادرات بدون مشکل انجام شود.",
          "For exporting steel products, a set of official and standard documents must be prepared. Parsian Steel's international trade team handles and provides all required documents to ensure a smooth export process.",
          "لتصدير المنتجات الفولاذية، يجب إعداد مجموعة من الوثائق الرسمية والمعتمدة. يقوم فريق التجارة الدولية في بارسيان للفولاذ بإعداد وتقديم جميع الوثائق المطلوبة لضمان عملية تصدير سلسة.",
        ),
        bullets: [
          txt(
            "پروفرما اینویس (Proforma Invoice)",
            "Proforma Invoice",
            "فاتورة أولية (Proforma Invoice)",
          ),
          txt(
            "فاکتور نهایی (Commercial Invoice)",
            "Commercial Invoice",
            "فاتورة تجارية (Commercial Invoice)",
          ),
          txt(
            "گواهی مبدأ (Certificate of Origin)",
            "Certificate of Origin",
            "شهادة المنشأ (Certificate of Origin)",
          ),
          txt(
            "بارنامه (B/L – CMR)",
            "Bill of Lading (B/L – CMR)",
            "بوليصة الشحن (B/L – CMR)",
          ),
          txt(
            "بیمه‌نامه بین‌المللی",
            "International Insurance Certificate",
            "شهادة التأمين الدولية",
          ),
          txt(
            "لیست بسته‌بندی (Packing List)",
            "Packing List",
            "قائمة التعبئة (Packing List)",
          ),
          txt(
            "گواهی آنالیز کارخانه (MTC)",
            "Mill Test Certificate (MTC)",
            "شهادة اختبار المصنع (MTC)",
          ),
        ],
      },
      {
        id: 22,
        category: "export",
        icon: Globe,
        question: txt(
          "شرایط پرداخت برای سفارشات صادراتی چگونه است؟",
          "What are the payment terms for export orders?",
          "ما هي شروط الدفع للطلبات التصديرية؟",
        ),
        answer: txt(
          "شرایط پرداخت در سفارشات صادراتی مطابق قوانین تجارت بین‌الملل و تفاهم طرفین تعیین می‌شود. فولاد پارسین انعطاف‌پذیری بالایی در ارائه روش‌های مختلف پرداخت دارد.",
          "Payment terms for export orders follow international trade rules and mutual agreements. Parsian Steel offers high flexibility in providing various payment methods.",
          "تتحدد شروط الدفع في الطلبات التصديرية وفق قوانين التجارة الدولية واتفاق الطرفين. توفر بارسيان للفولاذ مرونة كبيرة في تقديم طرق الدفع المختلفة.",
        ),
        bullets: [
          txt(
            "اعتبار اسنادی (LC) — رایج‌ترین روش استاندارد",
            "Letter of Credit (LC) — the most common standard method",
            "الاعتماد المستندي (LC) — الأكثر شيوعاً",
          ),
          txt(
            "پیش‌پرداخت کامل (TT)",
            "Full prepayment (TT)",
            "الدفع المسبق الكامل (TT)",
          ),
          txt(
            "پرداخت مرحله‌ای برای سفارشات حجیم",
            "Installment payments for large orders",
            "الدفع على مراحل للطلبات الكبيرة",
          ),
          txt(
            "وسترن یونیون / حواله ارزی ویژه کشورهای همسایه",
            "Western Union / direct transfer for neighboring countries",
            "ويسترن يونيون / الحوالات للدول المجاورة",
          ),
        ],
      },
      {
        id: 23,
        category: "export",
        icon: Globe,
        question: txt(
          "مدت زمان آماده‌سازی و ارسال سفارشات صادراتی چقدر است؟",
          "How long does it take to prepare and ship export orders?",
          "كم يستغرق تجهيز وشحن الطلبات التصديرية؟",
        ),
        answer: txt(
          "مدت زمان آماده‌سازی سفارشات صادراتی به نوع محصول، حجم سفارش و مقصد بستگی دارد. فولاد پارسین روند صادرات را به حداقل زمان ممکن کاهش داده است تا مشتریان بین‌المللی بدون تأخیر محموله خود را دریافت کنند.",
          "The preparation time for export orders depends on product type, volume and destination. Parsian Steel has optimized its export process to minimize delivery times for international clients.",
          "يعتمد وقت تجهيز الطلبات التصديرية على نوع المنتج وحجم الطلب والوجهة. قامت بارسيان للفولاذ بتسريع عملية التصدير لضمان وصول الشحنات إلى العملاء الدوليين دون تأخير.",
        ),
        bullets: [
          txt(
            "آماده‌سازی بار: ۲ تا ۵ روز کاری",
            "Order preparation: 2 to 5 business days",
            "تجهيز الطلب: من ٢ إلى ٥ أيام عمل",
          ),
          txt(
            "حمل زمینی به مرزها: ۱ تا ۷ روز",
            "Land transport to borders: 1 to 7 days",
            "النقل البري إلى الحدود: من يوم إلى ٧ أيام",
          ),
          txt(
            "حمل دریایی: ۷ تا ۲۱ روز بسته به مقصد",
            "Sea transport: 7 to 21 days depending on destination",
            "النقل البحري: من ٧ إلى ٢١ يوماً حسب الوجهة",
          ),
          txt(
            "امکان تسریع فرآیند برای سفارشات فوری",
            "Fast-track available for urgent orders",
            "إمكانية التسريع للطلبات العاجلة",
          ),
        ],
      },
    ],
    [txt],
  );

  // ══════════════════════════════════════════════════
  //  State‌ها
  // ══════════════════════════════════════════════════
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [openId, setOpenId] = useState(null);

  // ══════════════════════════════════════════════════
  //  فیلتر و جستجو
  // ══════════════════════════════════════════════════
  const filteredFaqs = useMemo(() => {
    let items = faqData;

    if (activeCategory !== "all") {
      items = items.filter((f) => f.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      items = items.filter(
        (f) =>
          f.question.toLowerCase().includes(q) ||
          f.answer.toLowerCase().includes(q),
      );
    }

    return items;
  }, [faqData, activeCategory, searchQuery]);

  const handleToggle = useCallback((id) => {
    setOpenId((prev) => (prev === id ? null : id));
  }, []);

  // ══════════════════════════════════════════════════
  //  JSX
  // ══════════════════════════════════════════════════
  return (
    <div
      className="min-h-screen bg-gradient-to-b from-slate-50 to-white font-[Vazirmatn]"
      dir={lang === "en" ? "ltr" : "rtl"}
    >
      {/* ─── Hero Section ─── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#1F4788] via-[#1a3d73] to-[#122c54]">
        {/* دکور */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 right-0 h-96 w-96 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-sky-400/10 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-5xl px-4 pb-16 pt-28 text-center md:pb-24 md:pt-36">
          {/* بج */}
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm text-white backdrop-blur-sm">
            <HelpCircle size={16} />
            {txt("سؤالات متداول", "FAQ", "الأسئلة الشائعة")}
          </span>

          <h1 className="mb-5 text-3xl font-extrabold leading-tight text-white md:text-5xl">
            {txt(
              "پاسخ به سؤالات شما",
              "Answers to Your Questions",
              "إجابات على أسئلتكم",
            )}
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-8 text-white/70 md:text-lg">
            {txt(
              "در این بخش، پاسخ سؤالات رایج مشتریان درباره محصولات، قیمت‌گذاری، ارسال، کیفیت و خدمات صادراتی فولاد پارسین را بیابید.",
              "Find answers to common questions about Parsian Steel's products, pricing, shipping, quality and export services.",
              "اعثر على إجابات للأسئلة الشائعة حول منتجات بارسيان للفولاذ وأسعارها وشحنها وجودتها وخدمات التصدير.",
            )}
          </p>

          {/* جستجو */}
          <div className="mx-auto mt-10 max-w-xl">
            <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-5 py-3 backdrop-blur-md transition-colors focus-within:border-white/40">
              <Search size={20} className="shrink-0 text-white/60" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setOpenId(null);
                }}
                placeholder={txt(
                  "جستجوی سؤال یا کلمه کلیدی …",
                  "Search question or keyword …",
                  "ابحث عن سؤال أو كلمة مفتاحية …",
                )}
                className="flex-1 bg-transparent text-white placeholder-white/40 outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="text-white/50 transition-colors hover:text-white"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* موج پایین */}
        <div className="absolute -bottom-px left-0 w-full overflow-hidden">
          <svg
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            className="h-12 w-full fill-slate-50 md:h-20"
          >
            <path
              d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z"
              opacity=".25"
            />
            <path
              d="M0,0V15.81C13,36.92,27.64,56.86,47.69,72.05,99.41,111.27,165,111,224.58,91.58c31.15-10.15,60.09-26.07,89.67-39.8,40.92-19,84.73-46,130.83-49.67,36.26-2.85,70.9,9.42,98.6,31.56,31.77,25.39,62.32,62,103.63,73,40.44,10.79,81.35-6.69,119.13-24.28s75.16-39,116.92-43.05c59.73-5.85,113.28,22.88,168.9,38.84,30.2,8.66,59,6.17,87.09-7.5,22.43-10.89,48-26.93,60.65-49.24V0Z"
              opacity=".5"
            />
            <path d="M0,0V5.63C149.93,59,314.09,71.32,475.83,42.57c43-7.64,84.23-20.12,127.61-26.46,59-8.63,112.48,12.24,165.56,35.4C827.93,77.22,886,95.24,951.2,90c86.53-7,172.46-45.71,248.8-84.81V0Z" />
          </svg>
        </div>
      </section>

      {/* ─── بدنه اصلی ─── */}
      <section className="relative mx-auto max-w-5xl px-4 py-12 md:py-20">
        {/* فیلتر دسته‌بندی */}
        <div className="mb-10 flex flex-wrap justify-center gap-2 md:gap-3">
          {categories.map((cat) => {
            const CatIcon = cat.icon;
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                onClick={() => {
                  setActiveCategory(cat.key);
                  setOpenId(null);
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-300 md:px-5 ${
                  isActive
                    ? "bg-[#1F4788] text-white shadow-lg shadow-[#1F4788]/25"
                    : "bg-white text-gray-600 shadow-sm hover:bg-[#1F4788]/5 hover:text-[#1F4788]"
                }`}
              >
                <CatIcon size={16} />
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* تعداد نتایج */}
        {searchQuery.trim() && (
          <p className="mb-6 text-center text-sm text-gray-500">
            {txt(
              `${filteredFaqs.length} نتیجه یافت شد`,
              `${filteredFaqs.length} result(s) found`,
              `تم العثور على ${filteredFaqs.length} نتيجة`,
            )}
          </p>
        )}

        {/* لیست آکاردئون‌ها */}
        {filteredFaqs.length > 0 ? (
          <div>
            {filteredFaqs.map((item) => (
              <AccordionItem
                key={item.id}
                item={item}
                isOpen={openId === item.id}
                onToggle={handleToggle}
                lang={lang}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-gray-300 bg-white py-20 text-center">
            <Search size={48} className="mb-4 text-gray-300" />
            <p className="text-lg font-semibold text-gray-500">
              {txt(
                "نتیجه‌ای یافت نشد",
                "No results found",
                "لم يتم العثور على نتائج",
              )}
            </p>
            <p className="mt-2 text-sm text-gray-400">
              {txt(
                "عبارت دیگری جستجو کنید یا فیلتر را تغییر دهید.",
                "Try a different search term or change the filter.",
                "جرّب مصطلح بحث مختلف أو غيّر الفلتر.",
              )}
            </p>
          </div>
        )}
      </section>

      {/* ─── CTA پایانی ─── */}
      <section className="mx-auto max-w-5xl px-4 pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1F4788] to-[#122c54] p-10 text-center md:p-16">
          {/* تزئین */}
          <div className="pointer-events-none absolute -top-20 right-0 h-72 w-72 rounded-full bg-white/5 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 left-0 h-56 w-56 rounded-full bg-sky-400/10 blur-3xl" />

          <div className="relative z-10">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm text-white backdrop-blur-sm">
              <MessageCircle size={16} />
              {txt(
                "هنوز سؤالی دارید؟",
                "Still have questions?",
                "لا تزال لديك أسئلة؟",
              )}
            </span>

            <h2 className="mb-4 text-2xl font-extrabold text-white md:text-3xl">
              {txt(
                "پاسخ سؤال خود را پیدا نکردید؟",
                "Didn't find your answer?",
                "لم تجد إجابة سؤالك؟",
              )}
            </h2>

            <p className="mx-auto mb-8 max-w-xl leading-8 text-white/70">
              {txt(
                "تیم پشتیبانی فولاد پارسین آماده پاسخ‌گویی به سؤالات شماست. همین حالا با ما تماس بگیرید یا درخواست خود را از طریق فرم تماس ارسال کنید.",
                "Parsian Steel's support team is ready to answer your questions. Contact us now or submit your inquiry through the contact form.",
                "فريق دعم بارسيان للفولاذ مستعد للإجابة على أسئلتكم. تواصلوا معنا الآن أو أرسلوا استفساركم عبر نموذج الاتصال.",
              )}
            </p>

            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3.5 text-sm font-bold text-[#1F4788] shadow-lg transition-all hover:bg-gray-100 hover:shadow-xl"
              >
                <MessageCircle size={18} />
                {txt("تماس با ما", "Contact Us", "اتصل بنا")}
              </Link>

              <a
                href="tel:+982100000000"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-8 py-3.5 text-sm font-bold text-white transition-all hover:bg-white/10"
              >
                <Phone size={18} />
                {txt("۰۲۱-۰۰۰۰۰۰۰۰", "021-00000000", "٠٢١-٠٠٠٠٠٠٠٠")}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
