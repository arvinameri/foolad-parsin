// server/scripts/seedFromJson.js
const fs = require("fs");
const path = require("path");
const { Sequelize, DataTypes } = require("sequelize");

// --- پیکربندی دیتابیس ---
const sequelize = new Sequelize(
  process.env.DB_NAME || "steel_price_db",
  process.env.DB_USER || "root",
  process.env.DB_PASS || "",
  {
    host: process.env.DB_HOST || "localhost",
    dialect: "mysql",
    logging: false,
  },
);

// --- تعریف مدل Category ---
const Category = sequelize.define(
  "Category",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    name_fa: { type: DataTypes.STRING, allowNull: false },
    slug: { type: DataTypes.STRING, unique: true, allowNull: false },
    parent_id: { type: DataTypes.INTEGER, allowNull: true },
    icon: { type: DataTypes.STRING, allowNull: true },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
    status: {
      type: DataTypes.ENUM("active", "inactive"),
      defaultValue: "active",
    },
    is_size_category: { type: DataTypes.BOOLEAN, defaultValue: false },
    size_value: { type: DataTypes.STRING, allowNull: true },
    meta_title: { type: DataTypes.STRING, allowNull: true },
    meta_description: { type: DataTypes.TEXT, allowNull: true },
  },
  { tableName: "categories", timestamps: true },
);

Category.belongsTo(Category, { as: "parent", foreignKey: "parent_id" });
Category.hasMany(Category, { as: "children", foreignKey: "parent_id" });

// --- تعریف مدل ScrapedTable ---
const ScrapedTable = sequelize.define(
  "ScrapedTable",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    category_id: { type: DataTypes.INTEGER, allowNull: false },
    table_name: { type: DataTypes.STRING, allowNull: false },
    table_index: { type: DataTypes.INTEGER, defaultValue: 0 },
    headers: { type: DataTypes.JSON, allowNull: false },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  { tableName: "scraped_tables", timestamps: true },
);

// --- تعریف مدل ScrapedRow ---
const ScrapedRow = sequelize.define(
  "ScrapedRow",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    table_id: { type: DataTypes.INTEGER, allowNull: false },
    category_id: { type: DataTypes.INTEGER, allowNull: false },
    row_index: { type: DataTypes.INTEGER, defaultValue: 0 },
    data: { type: DataTypes.JSON, allowNull: false }, // تمام ستون‌ها به صورت JSON
    product_name: { type: DataTypes.STRING, allowNull: true },
    price: { type: DataTypes.STRING, allowNull: true },
    price_numeric: { type: DataTypes.BIGINT, allowNull: true },
    is_contact_price: { type: DataTypes.BOOLEAN, defaultValue: false },
    fluctuation: { type: DataTypes.STRING, allowNull: true },
    updated_label: { type: DataTypes.STRING, allowNull: true },
    // فیلدهای override ادمین
    is_manual_override: { type: DataTypes.BOOLEAN, defaultValue: false },
    manual_price: { type: DataTypes.BIGINT, allowNull: true },
    manual_note: { type: DataTypes.STRING, allowNull: true },
  },
  { tableName: "scraped_rows", timestamps: true },
);

// --- روابط ---
ScrapedTable.belongsTo(Category, { foreignKey: "category_id" });
Category.hasMany(ScrapedTable, { foreignKey: "category_id" });
ScrapedTable.hasMany(ScrapedRow, { foreignKey: "table_id" });
ScrapedRow.belongsTo(ScrapedTable, { foreignKey: "table_id" });
ScrapedRow.belongsTo(Category, { foreignKey: "category_id" });
Category.hasMany(ScrapedRow, { foreignKey: "category_id" });

// ===================================================================
// نقشه کامل دسته‌بندی‌ها
// ===================================================================
const CATEGORY_MAP = {
  // ---- دسته‌بندی‌های اصلی ----
  rebar: {
    name: "Rebar",
    name_fa: "میلگرد",
    icon: "🔩",
    sort_order: 1,
  },
  beam: {
    name: "Beam",
    name_fa: "تیرآهن",
    icon: "🏗️",
    sort_order: 2,
  },
  "metal-pipe": {
    name: "Metal Pipe",
    name_fa: "لوله فلزی",
    icon: "🔧",
    sort_order: 3,
  },
  "steel-sheet": {
    name: "Steel Sheet",
    name_fa: "ورق فولادی",
    icon: "📄",
    sort_order: 4,
  },
  "steel-profile-square-tube": {
    name: "Steel Profile & Square Tube",
    name_fa: "پروفیل و قوطی فولادی",
    icon: "📐",
    sort_order: 5,
  },
  "steel-t-bars-studs-angles": {
    name: "T-bars, Studs & Angles",
    name_fa: "ناودانی، نبشی و سپری",
    icon: "📏",
    sort_order: 6,
  },
  "steel-wire-products": {
    name: "Steel Wire Products",
    name_fa: "مفتول و محصولات سیمی",
    icon: "🔗",
    sort_order: 7,
  },
  "steel-ingots": {
    name: "Steel Ingots",
    name_fa: "شمش فولادی",
    icon: "🧱",
    sort_order: 8,
  },
  "steel-basic-materials": {
    name: "Steel Basic Materials",
    name_fa: "مواد اولیه فولادی",
    icon: "⚙️",
    sort_order: 9,
  },

  // ---- زیردسته‌های میلگرد ----
  "ribbed-rebar-price": {
    name: "Ribbed Rebar",
    name_fa: "میلگرد آجدار",
    parent: "rebar",
    sort_order: 1,
  },
  "plain-rebar-price": {
    name: "Plain Rebar",
    name_fa: "میلگرد ساده",
    parent: "rebar",
    sort_order: 2,
  },
  "coiled-rebar-price": {
    name: "Coiled Rebar",
    name_fa: "میلگرد کلاف",
    parent: "rebar",
    sort_order: 3,
  },
  "stirrup-rebar-price": {
    name: "Stirrup Rebar",
    name_fa: "میلگرد خاموت",
    parent: "rebar",
    sort_order: 4,
  },
  "alloy-rebar-price": {
    name: "Alloy Rebar",
    name_fa: "میلگرد آلیاژی",
    parent: "rebar",
    sort_order: 5,
  },
  "trans-rebar-price": {
    name: "Trans Rebar",
    name_fa: "میلگرد ترانس",
    parent: "rebar",
    sort_order: 6,
  },
  "ladder-rebar-price": {
    name: "Ladder Rebar",
    name_fa: "میلگرد نردبانی",
    parent: "rebar",
    sort_order: 7,
  },

  // ---- زیردسته‌های تیرآهن ----
  "ipe-beam-price": {
    name: "IPE Beam",
    name_fa: "تیرآهن IPE",
    parent: "beam",
    sort_order: 1,
  },
  "h-beam-price": {
    name: "H-Beam",
    name_fa: "تیرآهن بال پهن (H)",
    parent: "beam",
    sort_order: 2,
  },
  "honeycomb-beam-price": {
    name: "Honeycomb Beam",
    name_fa: "تیرآهن لانه زنبوری",
    parent: "beam",
    sort_order: 3,
  },

  // ---- زیردسته‌های لوله فلزی ----
  "manisman-pipe-price": {
    name: "Manisman Pipe",
    name_fa: "لوله مانیسمان",
    parent: "metal-pipe",
    sort_order: 1,
  },
  "galvanized-pipe-price": {
    name: "Galvanized Pipe",
    name_fa: "لوله گالوانیزه",
    parent: "metal-pipe",
    sort_order: 2,
  },
  "steel-gas-pipe-price": {
    name: "Steel Gas Pipe",
    name_fa: "لوله گازی فولادی",
    parent: "metal-pipe",
    sort_order: 3,
  },
  "steel-spiral-pipe-price": {
    name: "Steel Spiral Pipe",
    name_fa: "لوله اسپیرال فولادی",
    parent: "metal-pipe",
    sort_order: 4,
  },
  "industrial-pipe-price": {
    name: "Industrial Pipe",
    name_fa: "لوله صنعتی",
    parent: "metal-pipe",
    sort_order: 5,
  },
  "scaffolding-pipe-price": {
    name: "Scaffolding Pipe",
    name_fa: "لوله داربستی",
    parent: "metal-pipe",
    sort_order: 6,
  },
  "stainless-steel-furniture-pipe-price": {
    name: "Stainless Steel Furniture Pipe",
    name_fa: "لوله مبلی استیل",
    parent: "metal-pipe",
    sort_order: 7,
  },
  "well-casing-pipe-price": {
    name: "Well Casing Pipe",
    name_fa: "لوله جدار چاه",
    parent: "metal-pipe",
    sort_order: 8,
  },

  // ---- زیردسته‌های ورق فولادی ----
  "steel-black-sheet-price": {
    name: "Steel Black Sheet",
    name_fa: "ورق سیاه فولادی",
    parent: "steel-sheet",
    sort_order: 1,
  },
  "steel-oil-sheet-price": {
    name: "Steel Oil Sheet",
    name_fa: "ورق روغنی فولادی",
    parent: "steel-sheet",
    sort_order: 2,
  },
  "galvanized-sheet-price": {
    name: "Galvanized Sheet",
    name_fa: "ورق گالوانیزه",
    parent: "steel-sheet",
    sort_order: 3,
  },
  "acid-wash-steel-sheet-price": {
    name: "Acid Wash Sheet",
    name_fa: "ورق اسیدشویی",
    parent: "steel-sheet",
    sort_order: 4,
  },
  "steel-color-coated-sheet-price": {
    name: "Color Coated Sheet",
    name_fa: "ورق رنگی",
    parent: "steel-sheet",
    sort_order: 5,
  },
  "steel-corrugated-sheet-price": {
    name: "Corrugated Sheet",
    name_fa: "ورق شیروانی",
    parent: "steel-sheet",
    sort_order: 6,
  },
  "steel-deck-sheet-price": {
    name: "Deck Sheet",
    name_fa: "ورق عرشه فولادی",
    parent: "steel-sheet",
    sort_order: 7,
  },
  "st-52": {
    name: "ST-52 Sheet",
    name_fa: "ورق ST-52",
    parent: "steel-sheet",
    sort_order: 8,
  },
  "aluminum-sheet-price": {
    name: "Aluminum Sheet",
    name_fa: "ورق آلومینیوم",
    parent: "steel-sheet",
    sort_order: 9,
  },
  "stainless-steel-sheet-price": {
    name: "Stainless Steel Sheet",
    name_fa: "ورق استیل",
    parent: "steel-sheet",
    sort_order: 10,
  },
  "steel-belts-price": {
    name: "Steel Belts",
    name_fa: "تسمه فولادی",
    parent: "steel-sheet",
    sort_order: 11,
  },

  // ---- زیردسته‌های پروفیل و قوطی ----
  "furniture-square-tube-price": {
    name: "Furniture Square Tube",
    name_fa: "قوطی مبلی",
    parent: "steel-profile-square-tube",
    sort_order: 1,
  },
  "column-box-square-tube-price": {
    name: "Column Box Square Tube",
    name_fa: "قوطی ستونی",
    parent: "steel-profile-square-tube",
    sort_order: 2,
  },
  "galvanized-square-tube-price": {
    name: "Galvanized Square Tube",
    name_fa: "قوطی گالوانیزه",
    parent: "steel-profile-square-tube",
    sort_order: 3,
  },
  "z-purlin-price": {
    name: "Z Purlin",
    name_fa: "زد پرلین",
    parent: "steel-profile-square-tube",
    sort_order: 4,
  },
  "c-purlin-price": {
    name: "C Purlin",
    name_fa: "سی پرلین",
    parent: "steel-profile-square-tube",
    sort_order: 5,
  },
  "door-widow-profile-price": {
    name: "Door & Window Profile",
    name_fa: "پروفیل درب و پنجره",
    parent: "steel-profile-square-tube",
    sort_order: 6,
  },
  "flashing-profile-price": {
    name: "Flashing Profile",
    name_fa: "پروفیل فلاشینگ",
    parent: "steel-profile-square-tube",
    sort_order: 7,
  },
  "industrial-square-tube-price": {
    name: "Industrial Square Tube",
    name_fa: "قوطی صنعتی",
    parent: "steel-profile-square-tube",
    sort_order: 8,
  },
  "patterned-profile-price": {
    name: "Patterned Profile",
    name_fa: "پروفیل طرح‌دار",
    parent: "steel-profile-square-tube",
    sort_order: 9,
  },

  // ---- زیردسته‌های ناودانی، نبشی، سپری ----
  "steel-angle-price": {
    name: "Steel Angle",
    name_fa: "نبشی فولادی",
    parent: "steel-t-bars-studs-angles",
    sort_order: 1,
  },
  "steel-stud-price": {
    name: "Steel Stud",
    name_fa: "ناودانی فولادی",
    parent: "steel-t-bars-studs-angles",
    sort_order: 2,
  },
  "steel-t-bar-price": {
    name: "Steel T-Bar",
    name_fa: "سپری فولادی",
    parent: "steel-t-bars-studs-angles",
    sort_order: 3,
  },

  // ---- زیردسته‌های مفتول و محصولات سیمی ----
  "steel-wire-price": {
    name: "Steel Wire",
    name_fa: "مفتول فولادی",
    parent: "steel-wire-products",
    sort_order: 1,
  },
  "steel-wire-mesh-price_steel-fence-mesh": {
    name: "Steel Fence Mesh",
    name_fa: "مش حصاری فولادی",
    parent: "steel-wire-products",
    sort_order: 2,
  },
  "steel-wire-mesh-price_hexagonal-wire-mesh": {
    name: "Hexagonal Wire Mesh",
    name_fa: "توری مرغی (شش‌ضلعی)",
    parent: "steel-wire-products",
    sort_order: 3,
  },
  "steel-wire-mesh-price_gabion-mesh": {
    name: "Gabion Mesh",
    name_fa: "توری گابیون",
    parent: "steel-wire-products",
    sort_order: 4,
  },
  "steel-wire-mesh-price_chicken-wire-mesh": {
    name: "Chicken Wire Mesh",
    name_fa: "توری مرغی",
    parent: "steel-wire-products",
    sort_order: 5,
  },
  "steel-wire-mesh-price_crimped-wire-mesh": {
    name: "Crimped Wire Mesh",
    name_fa: "توری پرسی",
    parent: "steel-wire-products",
    sort_order: 6,
  },
  "barbed-wire-price_linear-barbed-wire": {
    name: "Linear Barbed Wire",
    name_fa: "سیم خاردار خطی",
    parent: "steel-wire-products",
    sort_order: 7,
  },
  "barbed-wire-price_circular-barbed-wire": {
    name: "Circular Barbed Wire",
    name_fa: "سیم خاردار حلقوی",
    parent: "steel-wire-products",
    sort_order: 8,
  },
  "barbed-wire-price_circular-razor-barbed-wire": {
    name: "Circular Razor Barbed Wire",
    name_fa: "سیم خاردار تیغ‌دار حلقوی",
    parent: "steel-wire-products",
    sort_order: 9,
  },
  "steel-fence-post-price_simple-steel-fence-post": {
    name: "Simple Fence Post",
    name_fa: "پایه حصار ساده",
    parent: "steel-wire-products",
    sort_order: 10,
  },
  "steel-fence-post-price_one-end-bent-fence-post": {
    name: "One End Bent Fence Post",
    name_fa: "پایه حصار یکسر خم",
    parent: "steel-wire-products",
    sort_order: 11,
  },
  "steel-fence-post-price_two-end-bent-fence-post": {
    name: "Two End Bent Fence Post",
    name_fa: "پایه حصار دوسر خم",
    parent: "steel-wire-products",
    sort_order: 12,
  },
  "steel-truss-price": {
    name: "Steel Truss",
    name_fa: "خرپا فولادی",
    parent: "steel-wire-products",
    sort_order: 13,
  },
  "steel-zig-zag-rebar-price": {
    name: "Zig Zag Rebar",
    name_fa: "میلگرد زیگزاگ",
    parent: "steel-wire-products",
    sort_order: 14,
  },

  // ---- زیردسته‌های شمش فولادی ----
  "steel-ingot-price": {
    name: "Steel Ingot",
    name_fa: "شمش فولادی",
    parent: "steel-ingots",
    sort_order: 1,
  },
  "alloy-ingot-price": {
    name: "Alloy Ingot",
    name_fa: "شمش آلیاژی",
    parent: "steel-ingots",
    sort_order: 2,
  },

  // ---- زیردسته‌های مواد اولیه فولادی ----
  "sponge-iron-price": {
    name: "Sponge Iron",
    name_fa: "آهن اسفنجی",
    parent: "steel-basic-materials",
    sort_order: 1,
  },
  "ferro-alloy-price": {
    name: "Ferro Alloy",
    name_fa: "فروآلیاژ",
    parent: "steel-basic-materials",
    sort_order: 2,
  },
};

// --- نقشه فایل‌ها به slug دسته‌بندی ---
function fileToSlug(filename) {
  // حذف تاریخ و پسوند
  // مثال: beam_ipe-beam-price_2026-03-14_00-15.json -> beam_ipe-beam-price
  const withoutDate = filename.replace(
    /_\d{4}-\d{2}-\d{2}_\d{2}-\d{2}\.json$/,
    "",
  );

  // مدیریت فایل‌های size_
  if (withoutDate.startsWith("size_")) {
    return withoutDate; // مثل size_rebar_10
  }

  // مدیریت فایل‌های عادی
  const parts = withoutDate.split("_");
  if (parts.length >= 2) {
    const parentSlug = parts[0]; // beam, rebar, metal-pipe, ...
    const childPart = parts.slice(1).join("_"); // ipe-beam-price, ...
    return { parentSlug, childSlug: childPart };
  }

  return { parentSlug: withoutDate, childSlug: null };
}

// ===================================================================
// تابع اصلی Seed
// ===================================================================
async function seed() {
  const JSON_DIR =
    process.argv[2] || path.join(__dirname, "../../scraped_data");

  if (!fs.existsSync(JSON_DIR)) {
    console.error(`❌ پوشه JSON یافت نشد: ${JSON_DIR}`);
    console.log("استفاده: node seedFromJson.js /path/to/json/files");
    process.exit(1);
  }

  try {
    await sequelize.authenticate();
    console.log("✅ اتصال به دیتابیس برقرار شد");

    // ایجاد جداول
    await sequelize.sync({ force: true });
    console.log("✅ جداول ساخته شدند");

    // --- مرحله ۱: ایجاد دسته‌بندی‌های والد ---
    const parentCategories = {};
    const allCategories = {};

    const parentSlugs = [
      "rebar",
      "beam",
      "metal-pipe",
      "steel-sheet",
      "steel-profile-square-tube",
      "steel-t-bars-studs-angles",
      "steel-wire-products",
      "steel-ingots",
      "steel-basic-materials",
    ];

    for (const slug of parentSlugs) {
      const info = CATEGORY_MAP[slug];
      const cat = await Category.create({
        name: info.name,
        name_fa: info.name_fa,
        slug: slug,
        parent_id: null,
        icon: info.icon,
        sort_order: info.sort_order,
        status: "active",
        is_size_category: false,
      });
      parentCategories[slug] = cat;
      allCategories[slug] = cat;
      console.log(`  📁 دسته والد: ${info.name_fa} (${slug})`);
    }

    // --- مرحله ۲: ایجاد زیردسته‌ها ---
    for (const [slug, info] of Object.entries(CATEGORY_MAP)) {
      if (!info.parent) continue; // فقط زیردسته‌ها
      const parentCat = parentCategories[info.parent];
      if (!parentCat) {
        console.warn(`  ⚠️ والد ${info.parent} برای ${slug} یافت نشد`);
        continue;
      }
      const cat = await Category.create({
        name: info.name,
        name_fa: info.name_fa,
        slug: slug,
        parent_id: parentCat.id,
        sort_order: info.sort_order,
        status: "active",
        is_size_category: false,
      });
      allCategories[slug] = cat;
      console.log(
        `    📄 زیردسته: ${info.name_fa} (${slug}) → ${parentCat.dataValues.name_fa}`,
      );
    }

    // --- مرحله ۳: خواندن فایل‌های JSON ---
    const jsonFiles = fs
      .readdirSync(JSON_DIR)
      .filter((f) => f.endsWith(".json"));
    console.log(`\n📂 ${jsonFiles.length} فایل JSON یافت شد\n`);

    let totalTablesCreated = 0;
    let totalRowsCreated = 0;

    for (const file of jsonFiles) {
      const filePath = path.join(JSON_DIR, file);
      let jsonData;

      try {
        jsonData = JSON.parse(fs.readFileSync(filePath, "utf8"));
      } catch (e) {
        console.warn(`  ⚠️ خطا در خواندن ${file}: ${e.message}`);
        continue;
      }

      // تشخیص دسته‌بندی از نام فایل
      const fileInfo = fileToSlug(file);

      let categorySlug;
      let category;

      if (typeof fileInfo === "string" && fileInfo.startsWith("size_")) {
        // فایل سایز: size_rebar_10 → ایجاد زیردسته سایز
        const sizeParts = fileInfo.split("_"); // ['size', 'rebar', '10']
        const sizeParent = sizeParts[1]; // rebar یا beam
        const sizeValue = sizeParts[2]; // 10, 12, ...
        categorySlug = fileInfo;

        if (!allCategories[categorySlug]) {
          const parentCat = parentCategories[sizeParent];
          if (parentCat) {
            const sizeCat = await Category.create({
              name: `${sizeParent === "rebar" ? "Rebar" : "Beam"} Size ${sizeValue}`,
              name_fa: `${sizeParent === "rebar" ? "میلگرد" : "تیرآهن"} سایز ${sizeValue}`,
              slug: categorySlug,
              parent_id: parentCat.id,
              sort_order: parseInt(sizeValue) || 0,
              status: "active",
              is_size_category: true,
              size_value: sizeValue,
            });
            allCategories[categorySlug] = sizeCat;
            console.log(`    📏 سایز: ${sizeCat.dataValues.name_fa}`);
          }
        }
        category = allCategories[categorySlug];
      } else {
        // فایل عادی
        const { parentSlug, childSlug } = fileInfo;
        categorySlug = childSlug || parentSlug;

        // اول بگرد در allCategories
        category = allCategories[categorySlug];

        if (!category) {
          // شاید slug ترکیبی باشد مثل steel-wire-mesh-price_steel-fence-mesh
          // بگرد با ترکیب‌های مختلف
          const combinedSlug = `${childSlug}`;
          category = allCategories[combinedSlug];
        }

        if (!category) {
          console.warn(
            `  ⚠️ دسته‌بندی برای ${file} یافت نشد (slug: ${categorySlug})`,
          );
          // ایجاد خودکار
          const parentCat = parentCategories[fileInfo.parentSlug];
          if (parentCat) {
            const autoCat = await Category.create({
              name: categorySlug
                .replace(/-/g, " ")
                .replace(/price/g, "")
                .trim(),
              name_fa: jsonData.tables?.[0]?.name || categorySlug,
              slug: categorySlug,
              parent_id: parentCat.id,
              sort_order: 99,
              status: "active",
            });
            allCategories[categorySlug] = autoCat;
            category = autoCat;
            console.log(`    🔧 دسته خودکار: ${autoCat.dataValues.name_fa}`);
          }
        }
      }

      if (!category) {
        console.warn(`  ❌ رد شد: ${file}`);
        continue;
      }

      // --- مرحله ۴: درج جداول و ردیف‌ها ---
      const tables = jsonData.tables || [];
      for (const table of tables) {
        const scrapedTable = await ScrapedTable.create({
          category_id: category.id,
          table_name: table.name || "بدون نام",
          table_index: table.index || 0,
          headers: table.headers || [],
          sort_order: table.index || 0,
        });
        totalTablesCreated++;

        const rows = table.rows || [];
        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];

          // پیدا کردن نام محصول (اولین ستون متنی بعد از ردیف)
          const headers = table.headers || [];
          let productName = "";
          for (const h of headers) {
            if (h !== "ردیف" && h !== "نمودار" && row[h] && row[h].length > 3) {
              productName = row[h];
              break;
            }
          }

          // پیدا کردن قیمت
          const priceKey = headers.find((h) => h.includes("قیمت"));
          const priceVal = priceKey ? row[priceKey] : "";
          const isContact = priceVal === "تماس بگیرید" || priceVal === "";
          const priceNumeric = isContact
            ? null
            : parseInt(priceVal.replace(/,/g, "")) || null;

          // پیدا کردن نوسان
          const fluctKey = headers.find((h) => h.includes("نوسان"));
          const fluctuation = fluctKey ? row[fluctKey] : "";

          // پیدا کردن آپدیت
          const updateKey = headers.find((h) => h.includes("به روز"));
          const updatedLabel = updateKey ? row[updateKey] : "";

          await ScrapedRow.create({
            table_id: scrapedTable.id,
            category_id: category.id,
            row_index: i,
            data: row,
            product_name: productName,
            price: priceVal,
            price_numeric: priceNumeric,
            is_contact_price: isContact,
            fluctuation: fluctuation,
            updated_label: updatedLabel,
          });
          totalRowsCreated++;
        }
      }

      console.log(
        `  ✅ ${file} → ${tables.length} جدول، ${jsonData.totalRows || 0} ردیف`,
      );
    }

    console.log("\n" + "=".repeat(60));
    console.log(`🎉 Seed کامل شد!`);
    console.log(`   📁 دسته‌بندی‌ها: ${Object.keys(allCategories).length}`);
    console.log(`   📊 جداول: ${totalTablesCreated}`);
    console.log(`   📝 ردیف‌ها: ${totalRowsCreated}`);
    console.log("=".repeat(60));
  } catch (error) {
    console.error("❌ خطا:", error);
  } finally {
    await sequelize.close();
  }
}

seed();
