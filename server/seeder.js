// مسیر فایل: server/seeder.js
import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";
import Category from "./models/Category.js";
import connectDB from "./config/db.js";

dotenv.config();
connectDB();

// ─────────────────────────────────────────────────────────────────────────────
// ۳۸ دسته‌بندی — slug باید دقیقاً با SCRAPE_PAGES در scraper.js یکی باشد
// ─────────────────────────────────────────────────────────────────────────────
const CATEGORIES = [
  // ── میلگرد ──────────────────────────────────────────────────────────────
  {
    name: "Plain Rebar",
    name_fa: "میلگرد ساده",
    slug: "plain-rebar",
    display_order: 1,
  },
  { name: "Rebar", name_fa: "میلگرد آجدار", slug: "rebar", display_order: 2 },
  {
    name: "Coil Rebar",
    name_fa: "میلگرد کلاف",
    slug: "coil-rebar",
    display_order: 3,
  },
  { name: "Khamut", name_fa: "خاموت", slug: "khamut", display_order: 4 },
  {
    name: "Trans Rebar",
    name_fa: "تیرچه",
    slug: "trans-rebar",
    display_order: 5,
  },

  // ── تیرآهن ──────────────────────────────────────────────────────────────
  {
    name: "IPE Beam",
    name_fa: "تیرآهن IPE",
    slug: "ipe-beam",
    display_order: 10,
  },
  { name: "H Beam", name_fa: "تیرآهن هاش", slug: "h-beam", display_order: 11 },

  // ── ورق ─────────────────────────────────────────────────────────────────
  {
    name: "Black Sheet",
    name_fa: "ورق سیاه",
    slug: "black-sheet",
    display_order: 20,
  },
  {
    name: "Galvanized Sheet",
    name_fa: "ورق گالوانیزه",
    slug: "galvanized-sheet",
    display_order: 21,
  },
  {
    name: "Acid Washed Sheet",
    name_fa: "ورق اسیدشویی",
    slug: "acid-washed-sheet",
    display_order: 22,
  },
  {
    name: "Checkered Sheet",
    name_fa: "ورق برجسته",
    slug: "checkered-sheet",
    display_order: 23,
  },
  {
    name: "Oiled Sheet",
    name_fa: "ورق روغنی",
    slug: "oiled-sheet",
    display_order: 24,
  },
  {
    name: "Colored Sheet",
    name_fa: "ورق رنگی",
    slug: "colored-sheet",
    display_order: 25,
  },
  {
    name: "Aluminum Sheet",
    name_fa: "ورق آلومینیوم",
    slug: "aluminum-sheet",
    display_order: 26,
  },
  {
    name: "Stainless Steel Sheet",
    name_fa: "ورق استنلس استیل",
    slug: "stainless-steel-sheet",
    display_order: 27,
  },

  // ── لوله ─────────────────────────────────────────────────────────────────
  {
    name: "Furniture Pipe",
    name_fa: "لوله مبلی",
    slug: "furniture-pipe",
    display_order: 30,
  },
  {
    name: "Well Pipe",
    name_fa: "لوله چاه",
    slug: "well-pipe",
    display_order: 31,
  },
  {
    name: "Seamless Pipe",
    name_fa: "لوله بدون درز",
    slug: "seamless-pipe",
    display_order: 32,
  },
  {
    name: "Galvanized Pipe",
    name_fa: "لوله گالوانیزه",
    slug: "galvanized-pipe",
    display_order: 33,
  },
  {
    name: "Scaffolding Pipe",
    name_fa: "لوله داربست",
    slug: "scaffolding-pipe",
    display_order: 34,
  },

  // ── قوطی و پروفیل ────────────────────────────────────────────────────────
  {
    name: "Industrial Profile",
    name_fa: "پروفیل صنعتی",
    slug: "industrial-profile",
    display_order: 40,
  },
  {
    name: "Furniture Profile",
    name_fa: "پروفیل مبلی",
    slug: "furniture-profile",
    display_order: 41,
  },
  {
    name: "Galvanized Profile",
    name_fa: "پروفیل گالوانیزه",
    slug: "galvanized-profile",
    display_order: 42,
  },

  // ── نبشی و ناودانی ────────────────────────────────────────────────────────
  { name: "Angle", name_fa: "نبشی", slug: "angle", display_order: 50 },
  { name: "Channel", name_fa: "ناودانی", slug: "channel", display_order: 51 },
  { name: "T-Bar", name_fa: "سپری", slug: "t-bar", display_order: 52 },

  // ── مفتولی ───────────────────────────────────────────────────────────────
  {
    name: "Wire Mesh",
    name_fa: "توری مش",
    slug: "wire-mesh",
    display_order: 60,
  },
  { name: "Truss", name_fa: "خرپا", slug: "truss", display_order: 61 },
  {
    name: "Barbed Wire",
    name_fa: "سیم خاردار",
    slug: "barbed-wire",
    display_order: 62,
  },

  // ── شمش ──────────────────────────────────────────────────────────────────
  {
    name: "Steel Ingot",
    name_fa: "شمش فولاد",
    slug: "steel-ingot",
    display_order: 70,
  },
  {
    name: "Sponge Iron",
    name_fa: "آهن اسفنجی",
    slug: "sponge-iron",
    display_order: 71,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
const importData = async () => {
  try {
    console.log("🗑️  پاک کردن داده‌های قبلی...");
    await User.deleteMany();
    await Category.deleteMany();

    // ── ادمین ──────────────────────────────────────────────────────────────
    console.log("👤 ایجاد کاربر ادمین...");
    const adminUser = new User({
      full_name: "Admin Manager",
      email: "admin@foolad.com",
      password: "password123",
      role: "admin",
    });
    await adminUser.save();
    console.log("   ✅ ادمین: admin@foolad.com / password123");

    // ── دسته‌بندی‌ها ────────────────────────────────────────────────────────
    console.log(`\n📂 ایجاد ${CATEGORIES.length} دسته‌بندی...`);
    for (const cat of CATEGORIES) {
      await Category.create({
        ...cat,
        icon: "Box",
        status: "active",
      });
      console.log(`   ✅ ${cat.name_fa} (${cat.slug})`);
    }

    console.log("\n🎉 Seed با موفقیت انجام شد!");
    console.log(`   📂 ${CATEGORIES.length} دسته‌بندی ایجاد شد`);
    console.log("   👤 کاربر ادمین ایجاد شد");
    console.log("\n🚀 حالا می‌توانی اسکریپر را اجرا کنی:");
    console.log(
      "   node -e \"import('./utils/scraper.js').then(m => m.runAllScrapers())\"",
    );

    process.exit(0);
  } catch (error) {
    console.error(`\n❌ خطا: ${error.message}`);
    process.exit(1);
  }
};

importData();
