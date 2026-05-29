// مسیر فایل: server/seedCategories.js
import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import Category from "./models/Category.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// =============================================
// 10 دسته اصلی
// =============================================
const mainCategories = [
  {
    name: "Rebar",
    name_fa: "میلگرد",
    name_ar: "حديد التسليح",
    slug: "rebar",
    icon: "rebar",
    display_order: 1,
  },
  {
    name: "Beam",
    name_fa: "تیرآهن",
    name_ar: "جسور الحديد",
    slug: "beam",
    icon: "beam",
    display_order: 2,
  },
  {
    name: "Sheet",
    name_fa: "ورق",
    name_ar: "صفائح",
    slug: "sheet",
    icon: "sheet",
    display_order: 3,
  },
  {
    name: "Pipe",
    name_fa: "لوله",
    name_ar: "أنابيب",
    slug: "pipe",
    icon: "pipe",
    display_order: 4,
  },
  {
    name: "Profile",
    name_fa: "پروفیل",
    name_ar: "بروفيل",
    slug: "profile",
    icon: "profile",
    display_order: 5,
  },
  {
    name: "Angle & Channel",
    name_fa: "نبشی و ناودانی",
    name_ar: "زوايا وقنوات",
    slug: "angle-channel",
    icon: "angle",
    display_order: 6,
  },
  {
    name: "Wire Products",
    name_fa: "محصولات مفتولی",
    name_ar: "منتجات الأسلاك",
    slug: "wire-products",
    icon: "wire",
    display_order: 7,
  },
  {
    name: "Ingot",
    name_fa: "شمش و مواد اولیه",
    name_ar: "سبائك ومواد خام",
    slug: "ingot",
    icon: "ingot",
    display_order: 8,
  },
  {
    name: "Stud Bolt",
    name_fa: "استاد بولت",
    name_ar: "مسامير",
    slug: "stud-bolt",
    icon: "bolt",
    display_order: 9,
  },
  {
    name: "Fitting",
    name_fa: "اتصالات",
    name_ar: "تجهيزات",
    slug: "fitting",
    icon: "fitting",
    display_order: 10,
  },
];

// =============================================
// 86 زیردسته - هر کدام با json_slugs مچ شده با نام فایل‌های JSON
// parent_slug مشخص میکنه زیرمجموعه کدوم دسته اصلیه
// =============================================
const subCategories = [
  // ──────────── میلگرد (rebar) ────────────
  {
    name: "Rebar 8",
    name_fa: "میلگرد ۸",
    slug: "rebar-8",
    parent_slug: "rebar",
    json_slugs: ["size_rebar_8"],
    display_order: 1,
  },
  {
    name: "Rebar 10",
    name_fa: "میلگرد ۱۰",
    slug: "rebar-10",
    parent_slug: "rebar",
    json_slugs: ["size_rebar_10"],
    display_order: 2,
  },
  {
    name: "Rebar 12",
    name_fa: "میلگرد ۱۲",
    slug: "rebar-12",
    parent_slug: "rebar",
    json_slugs: ["size_rebar_12"],
    display_order: 3,
  },
  {
    name: "Rebar 14",
    name_fa: "میلگرد ۱۴",
    slug: "rebar-14",
    parent_slug: "rebar",
    json_slugs: ["size_rebar_14"],
    display_order: 4,
  },
  {
    name: "Rebar 16",
    name_fa: "میلگرد ۱۶",
    slug: "rebar-16",
    parent_slug: "rebar",
    json_slugs: ["size_rebar_16"],
    display_order: 5,
  },
  {
    name: "Rebar 18",
    name_fa: "میلگرد ۱۸",
    slug: "rebar-18",
    parent_slug: "rebar",
    json_slugs: ["size_rebar_18"],
    display_order: 6,
  },
  {
    name: "Rebar 20",
    name_fa: "میلگرد ۲۰",
    slug: "rebar-20",
    parent_slug: "rebar",
    json_slugs: ["size_rebar_20"],
    display_order: 7,
  },
  {
    name: "Rebar 22",
    name_fa: "میلگرد ۲۲",
    slug: "rebar-22",
    parent_slug: "rebar",
    json_slugs: ["size_rebar_22"],
    display_order: 8,
  },
  {
    name: "Rebar 25",
    name_fa: "میلگرد ۲۵",
    slug: "rebar-25",
    parent_slug: "rebar",
    json_slugs: ["size_rebar_25"],
    display_order: 9,
  },
  {
    name: "Rebar 28",
    name_fa: "میلگرد ۲۸",
    slug: "rebar-28",
    parent_slug: "rebar",
    json_slugs: ["size_rebar_28"],
    display_order: 10,
  },
  {
    name: "Rebar 32",
    name_fa: "میلگرد ۳۲",
    slug: "rebar-32",
    parent_slug: "rebar",
    json_slugs: ["size_rebar_32"],
    display_order: 11,
  },
  {
    name: "Plain Rebar",
    name_fa: "میلگرد ساده",
    slug: "plain-rebar",
    parent_slug: "rebar",
    json_slugs: ["size_plain-rebar"],
    display_order: 12,
  },
  {
    name: "Coil Rebar",
    name_fa: "میلگرد کلاف",
    slug: "coil-rebar",
    parent_slug: "rebar",
    json_slugs: ["size_coil-rebar"],
    display_order: 13,
  },
  {
    name: "Khamut",
    name_fa: "خاموت",
    slug: "khamut",
    parent_slug: "rebar",
    json_slugs: ["size_khamut"],
    display_order: 14,
  },
  {
    name: "Trans Rebar",
    name_fa: "میلگرد ترانس",
    slug: "trans-rebar",
    parent_slug: "rebar",
    json_slugs: ["size_trans-rebar"],
    display_order: 15,
  },
  {
    name: "Alloy Rebar",
    name_fa: "میلگرد آلیاژی",
    slug: "alloy-rebar",
    parent_slug: "rebar",
    json_slugs: ["size_alloy-rebar"],
    display_order: 16,
  },
  {
    name: "Ladder Rebar",
    name_fa: "میلگرد بستر",
    slug: "ladder-rebar",
    parent_slug: "rebar",
    json_slugs: ["size_ladder-rebar"],
    display_order: 17,
  },

  // ──────────── تیرآهن (beam) ────────────
  {
    name: "Beam 12",
    name_fa: "تیرآهن ۱۲",
    slug: "beam-12",
    parent_slug: "beam",
    json_slugs: ["size_beam_12"],
    display_order: 1,
  },
  {
    name: "Beam 14",
    name_fa: "تیرآهن ۱۴",
    slug: "beam-14",
    parent_slug: "beam",
    json_slugs: ["size_beam_14"],
    display_order: 2,
  },
  {
    name: "Beam 16",
    name_fa: "تیرآهن ۱۶",
    slug: "beam-16",
    parent_slug: "beam",
    json_slugs: ["size_beam_16"],
    display_order: 3,
  },
  {
    name: "Beam 18",
    name_fa: "تیرآهن ۱۸",
    slug: "beam-18",
    parent_slug: "beam",
    json_slugs: ["size_beam_18"],
    display_order: 4,
  },
  {
    name: "Beam 20",
    name_fa: "تیرآهن ۲۰",
    slug: "beam-20",
    parent_slug: "beam",
    json_slugs: ["size_beam_20"],
    display_order: 5,
  },
  {
    name: "Beam 22",
    name_fa: "تیرآهن ۲۲",
    slug: "beam-22",
    parent_slug: "beam",
    json_slugs: ["size_beam_22"],
    display_order: 6,
  },
  {
    name: "Beam 24",
    name_fa: "تیرآهن ۲۴",
    slug: "beam-24",
    parent_slug: "beam",
    json_slugs: ["size_beam_24"],
    display_order: 7,
  },
  {
    name: "Beam 27",
    name_fa: "تیرآهن ۲۷",
    slug: "beam-27",
    parent_slug: "beam",
    json_slugs: ["size_beam_27"],
    display_order: 8,
  },
  {
    name: "Beam 30",
    name_fa: "تیرآهن ۳۰",
    slug: "beam-30",
    parent_slug: "beam",
    json_slugs: ["size_beam_30"],
    display_order: 9,
  },
  {
    name: "Hash Beam",
    name_fa: "تیرآهن هاش",
    slug: "hash-beam",
    parent_slug: "beam",
    json_slugs: ["size_hash-beam"],
    display_order: 10,
  },
  {
    name: "Honeycomb Beam",
    name_fa: "تیرآهن لانه زنبوری",
    slug: "honeycomb-beam",
    parent_slug: "beam",
    json_slugs: ["size_honeycomb-beam"],
    display_order: 11,
  },

  // ──────────── ورق (sheet) ────────────
  {
    name: "Black Sheet",
    name_fa: "ورق سیاه",
    slug: "black-sheet",
    parent_slug: "sheet",
    json_slugs: ["size_black-sheet"],
    display_order: 1,
  },
  {
    name: "Oiled Sheet",
    name_fa: "ورق روغنی",
    slug: "oiled-sheet",
    parent_slug: "sheet",
    json_slugs: ["size_oiled-sheet"],
    display_order: 2,
  },
  {
    name: "Galvanized Sheet",
    name_fa: "ورق گالوانیزه",
    slug: "galvanized-sheet",
    parent_slug: "sheet",
    json_slugs: ["size_galvanized-sheet"],
    display_order: 3,
  },
  {
    name: "Acid Washed Sheet",
    name_fa: "ورق اسیدشویی",
    slug: "acid-washed-sheet",
    parent_slug: "sheet",
    json_slugs: ["size_acid-washed-sheet"],
    display_order: 4,
  },
  {
    name: "Checkered Sheet",
    name_fa: "ورق آجدار",
    slug: "checkered-sheet",
    parent_slug: "sheet",
    json_slugs: ["size_checkered-sheet"],
    display_order: 5,
  },
  {
    name: "Colored Sheet",
    name_fa: "ورق رنگی",
    slug: "colored-sheet",
    parent_slug: "sheet",
    json_slugs: ["size_colored-sheet"],
    display_order: 6,
  },
  {
    name: "Aluminum Sheet",
    name_fa: "ورق آلومینیوم",
    slug: "aluminum-sheet",
    parent_slug: "sheet",
    json_slugs: ["size_aluminum-sheet"],
    display_order: 7,
  },
  {
    name: "Stainless Steel Sheet",
    name_fa: "ورق استنلس استیل",
    slug: "stainless-steel-sheet",
    parent_slug: "sheet",
    json_slugs: ["size_stainless-steel-sheet"],
    display_order: 8,
  },

  // ──────────── لوله (pipe) ────────────
  {
    name: "Furniture Pipe",
    name_fa: "لوله مبلی",
    slug: "furniture-pipe",
    parent_slug: "pipe",
    json_slugs: ["size_furniture-pipe"],
    display_order: 1,
  },
  {
    name: "Well Pipe",
    name_fa: "لوله جدار چاه",
    slug: "well-pipe",
    parent_slug: "pipe",
    json_slugs: ["size_well-pipe"],
    display_order: 2,
  },
  {
    name: "Seamless Pipe",
    name_fa: "لوله مانیسمان",
    slug: "seamless-pipe",
    parent_slug: "pipe",
    json_slugs: ["size_seamless-pipe"],
    display_order: 3,
  },
  {
    name: "Galvanized Pipe",
    name_fa: "لوله گالوانیزه",
    slug: "galvanized-pipe",
    parent_slug: "pipe",
    json_slugs: ["size_galvanized-pipe"],
    display_order: 4,
  },
  {
    name: "Scaffolding Pipe",
    name_fa: "لوله داربستی",
    slug: "scaffolding-pipe",
    parent_slug: "pipe",
    json_slugs: ["size_scaffolding-pipe"],
    display_order: 5,
  },
  {
    name: "Industrial Pipe",
    name_fa: "لوله صنعتی",
    slug: "industrial-pipe",
    parent_slug: "pipe",
    json_slugs: ["size_industrial-pipe"],
    display_order: 6,
  },
  {
    name: "Gas Pipe",
    name_fa: "لوله گازی",
    slug: "gas-pipe",
    parent_slug: "pipe",
    json_slugs: ["size_gas-pipe"],
    display_order: 7,
  },

  // ──────────── پروفیل (profile) ────────────
  {
    name: "Industrial Profile",
    name_fa: "قوطی صنعتی",
    slug: "industrial-profile",
    parent_slug: "profile",
    json_slugs: ["size_industrial-profile"],
    display_order: 1,
  },
  {
    name: "Furniture Profile",
    name_fa: "قوطی مبلی",
    slug: "furniture-profile",
    parent_slug: "profile",
    json_slugs: ["size_furniture-profile"],
    display_order: 2,
  },
  {
    name: "Galvanized Profile",
    name_fa: "قوطی گالوانیزه",
    slug: "galvanized-profile",
    parent_slug: "profile",
    json_slugs: ["size_galvanized-profile"],
    display_order: 3,
  },
  {
    name: "Column Profile",
    name_fa: "قوطی ستونی",
    slug: "column-profile",
    parent_slug: "profile",
    json_slugs: ["size_column-profile"],
    display_order: 4,
  },
  {
    name: "Z Profile",
    name_fa: "پروفیل زد",
    slug: "z-profile",
    parent_slug: "profile",
    json_slugs: ["size_z-profile"],
    display_order: 5,
  },
  {
    name: "C Profile",
    name_fa: "پروفیل سی",
    slug: "c-profile",
    parent_slug: "profile",
    json_slugs: ["size_c-profile"],
    display_order: 6,
  },
  {
    name: "Gutter Profile",
    name_fa: "پروفیل آبرو",
    slug: "gutter-profile",
    parent_slug: "profile",
    json_slugs: ["size_gutter-profile"],
    display_order: 7,
  },
  {
    name: "Door Window Profile",
    name_fa: "پروفیل درب و پنجره",
    slug: "door-window-profile",
    parent_slug: "profile",
    json_slugs: ["size_door-window-profile"],
    display_order: 8,
  },

  // ──────────── نبشی و ناودانی (angle-channel) ────────────
  {
    name: "Angle",
    name_fa: "نبشی",
    slug: "angle",
    parent_slug: "angle-channel",
    json_slugs: ["size_angle"],
    display_order: 1,
  },
  {
    name: "T-Bar",
    name_fa: "سپری",
    slug: "t-bar",
    parent_slug: "angle-channel",
    json_slugs: ["size_t-bar"],
    display_order: 2,
  },
  {
    name: "Channel",
    name_fa: "ناودانی",
    slug: "channel",
    parent_slug: "angle-channel",
    json_slugs: ["size_channel"],
    display_order: 3,
  },

  // ──────────── محصولات مفتولی (wire-products) ────────────
  {
    name: "Wire Mesh",
    name_fa: "توری",
    slug: "wire-mesh",
    parent_slug: "wire-products",
    json_slugs: ["size_wire-mesh"],
    display_order: 1,
  },
  {
    name: "Fence Post",
    name_fa: "تیرحصار",
    slug: "fence-post",
    parent_slug: "wire-products",
    json_slugs: ["size_fence-post"],
    display_order: 2,
  },
  {
    name: "Truss",
    name_fa: "خرپا",
    slug: "truss",
    parent_slug: "wire-products",
    json_slugs: ["size_truss"],
    display_order: 3,
  },
  {
    name: "Barbed Wire",
    name_fa: "سیم خاردار",
    slug: "barbed-wire",
    parent_slug: "wire-products",
    json_slugs: ["size_barbed-wire"],
    display_order: 4,
  },

  // ──────────── شمش و مواد اولیه (ingot) ────────────
  {
    name: "Steel Ingot",
    name_fa: "شمش فولاد",
    slug: "steel-ingot",
    parent_slug: "ingot",
    json_slugs: ["size_steel-ingot"],
    display_order: 1,
  },
  {
    name: "Alloy Ingot",
    name_fa: "شمش آلیاژ",
    slug: "alloy-ingot",
    parent_slug: "ingot",
    json_slugs: ["size_alloy-ingot"],
    display_order: 2,
  },
  {
    name: "Sponge Iron",
    name_fa: "آهن اسفنجی",
    slug: "sponge-iron",
    parent_slug: "ingot",
    json_slugs: ["size_sponge-iron"],
    display_order: 3,
  },
  {
    name: "Ferro Alloy",
    name_fa: "فروآلیاژ",
    slug: "ferro-alloy",
    parent_slug: "ingot",
    json_slugs: ["size_ferro-alloy"],
    display_order: 4,
  },

  // ──────────── استاد بولت (stud-bolt) ────────────
  {
    name: "Stud Bolt",
    name_fa: "استاد بولت",
    slug: "stud-bolt-product",
    parent_slug: "stud-bolt",
    json_slugs: ["size_stud-bolt"],
    display_order: 1,
  },
  {
    name: "Hex Bolt",
    name_fa: "پیچ شش‌گوش",
    slug: "hex-bolt",
    parent_slug: "stud-bolt",
    json_slugs: ["size_hex-bolt"],
    display_order: 2,
  },
  {
    name: "Nut",
    name_fa: "مهره",
    slug: "nut",
    parent_slug: "stud-bolt",
    json_slugs: ["size_nut"],
    display_order: 3,
  },
  {
    name: "Washer",
    name_fa: "واشر",
    slug: "washer",
    parent_slug: "stud-bolt",
    json_slugs: ["size_washer"],
    display_order: 4,
  },

  // ──────────── اتصالات (fitting) ────────────
  {
    name: "Flange",
    name_fa: "فلنج",
    slug: "flange",
    parent_slug: "fitting",
    json_slugs: ["size_flange"],
    display_order: 1,
  },
  {
    name: "Elbow",
    name_fa: "زانو",
    slug: "elbow",
    parent_slug: "fitting",
    json_slugs: ["size_elbow"],
    display_order: 2,
  },
  {
    name: "Tee",
    name_fa: "سه‌راهی",
    slug: "tee",
    parent_slug: "fitting",
    json_slugs: ["size_tee"],
    display_order: 3,
  },
  {
    name: "Reducer",
    name_fa: "تبدیل",
    slug: "reducer",
    parent_slug: "fitting",
    json_slugs: ["size_reducer"],
    display_order: 4,
  },
  {
    name: "Cap",
    name_fa: "کپ",
    slug: "cap",
    parent_slug: "fitting",
    json_slugs: ["size_cap"],
    display_order: 5,
  },
  {
    name: "Valve",
    name_fa: "شیرآلات",
    slug: "valve",
    parent_slug: "fitting",
    json_slugs: ["size_valve"],
    display_order: 6,
  },
];

// =============================================
// اسکن پوشه scraped-json برای پیدا کردن json_slugs واقعی
// =============================================
function discoverJsonSlugs() {
  const jsonDir = path.join(__dirname, "..", "scraped-json");
  if (!fs.existsSync(jsonDir)) {
    console.log(
      "⚠️  پوشه scraped-json پیدا نشد، از json_slugs پیش‌فرض استفاده میشه",
    );
    return null;
  }

  const files = fs.readdirSync(jsonDir).filter((f) => f.endsWith(".json"));
  console.log(`📂 ${files.length} فایل JSON پیدا شد در scraped-json`);

  // استخراج slug از نام فایل: size_rebar_8_2026-03-14_00-17.json → size_rebar_8
  const slugs = files.map((f) => {
    // حذف تاریخ و زمان از آخر نام فایل
    const withoutExt = f.replace(".json", "");
    // الگو: name_YYYY-MM-DD_HH-MM
    const match = withoutExt.match(/^(.+?)_\d{4}-\d{2}-\d{2}_\d{2}-\d{2}$/);
    return match ? match[1] : withoutExt;
  });

  // حذف تکراری‌ها
  return [...new Set(slugs)];
}

// =============================================
// اجرای اصلی
// =============================================
const seedCategories = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected!");

    // اسکن فایل‌های JSON واقعی
    const realSlugs = discoverJsonSlugs();
    if (realSlugs) {
      console.log(`📋 json_slugs واقعی: ${realSlugs.length} عدد`);
      // لاگ slug هایی که در subCategories نیستن
      const definedSlugs = subCategories.flatMap((sc) => sc.json_slugs);
      const unmapped = realSlugs.filter((s) => !definedSlugs.includes(s));
      if (unmapped.length > 0) {
        console.log("⚠️  slug های JSON بدون دسته‌بندی:", unmapped);
      }
    }

    // مرحله 1: ساخت/آپدیت 10 دسته اصلی
    console.log("\n📁 ساخت دسته‌بندی‌های اصلی...");
    const parentMap = {}; // slug → ObjectId

    for (const cat of mainCategories) {
      const doc = await Category.findOneAndUpdate(
        { slug: cat.slug },
        {
          name: cat.name,
          name_fa: cat.name_fa,
          name_ar: cat.name_ar || "",
          slug: cat.slug,
          icon: cat.icon,
          display_order: cat.display_order,
          parent: null,
          status: "active",
        },
        { upsert: true, new: true },
      );
      parentMap[cat.slug] = doc._id;
      console.log(`  ✅ ${cat.name_fa} (${cat.slug})`);
    }

    // مرحله 2: ساخت/آپدیت زیردسته‌ها
    console.log("\n📂 ساخت زیردسته‌بندی‌ها...");
    let subCount = 0;

    for (const sub of subCategories) {
      const parentId = parentMap[sub.parent_slug];
      if (!parentId) {
        console.log(
          `  ❌ والد "${sub.parent_slug}" برای "${sub.slug}" پیدا نشد!`,
        );
        continue;
      }

      await Category.findOneAndUpdate(
        { slug: sub.slug },
        {
          name: sub.name,
          name_fa: sub.name_fa,
          name_ar: sub.name_ar || "",
          slug: sub.slug,
          parent: parentId,
          json_slugs: sub.json_slugs,
          display_order: sub.display_order,
          status: "active",
        },
        { upsert: true, new: true },
      );
      subCount++;
    }

    console.log(
      `\n🎉 تمام شد! ${mainCategories.length} دسته اصلی + ${subCount} زیردسته ساخته شد.`,
    );

    // مرحله 3: شمارش محصولات هر دسته
    console.log("\n📊 به‌روزرسانی تعداد محصولات...");
    const Product = (await import("./models/Product.js")).default;
    const allCats = await Category.find({});
    for (const cat of allCats) {
      const count = await Product.countDocuments({ category: cat._id });
      if (count !== cat.productCount) {
        await Category.updateOne({ _id: cat._id }, { productCount: count });
      }
    }
    console.log("✅ تعداد محصولات به‌روز شد.");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

seedCategories();
