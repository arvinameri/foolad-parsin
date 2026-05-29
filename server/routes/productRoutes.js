// server/routes/productRoutes.js
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { protect, admin } = require("../middleware/authMiddleware");
const {
  getProducts,
  getCategorySlugs,
  getFilterOptions,
  searchProducts,
  getProductsByFactory,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

// ============================================================
//  روت‌هایی که از Controller استفاده می‌کنند
// ============================================================

// GET /api/products/search         → جستجوی سریع (autocomplete)
router.get("/search", searchProducts);

// GET /api/products/category-slugs → لیست اسلاگ دسته‌بندی‌ها
router.get("/category-slugs", getCategorySlugs);

// GET /api/products/filter-options → گزینه‌های فیلتر (دراپ‌داون کارخانه، سایز، ...)
router.get("/filter-options", getFilterOptions);

// GET /api/products/by-factory     → محصولات گروه‌بندی بر اساس کارخانه
router.get("/by-factory", getProductsByFactory);

// ============================================================
//  GET /api/products/slug/:slug
//  دریافت تمام محصولات یک دسته‌بندی بر اساس categorySlug
//  (این روت مستقیم از مدل می‌خواند چون خروجی خاص جدولی دارد)
// ============================================================
router.get("/slug/:slug", async (req, res) => {
  try {
    const { slug } = req.params;
    console.log(`📥 درخواست دریافت محصولات با categorySlug: "${slug}"`);

    const products = await Product.find({
      categorySlug: slug,
      isActive: true,
    }).sort({ "source.tableIndex": 1, "source.rowIndex": 1 });

    console.log(`   🔍 تعداد محصولات یافت‌شده: ${products.length}`);

    if (!products || products.length === 0) {
      return res.status(404).json({
        success: false,
        message: "محصولی در این دسته‌بندی یافت نشد",
        hint: `categorySlug "${slug}" در دیتابیس وجود ندارد یا محصولات غیرفعال هستند`,
      });
    }

    const categoryTitle =
      products[0].categoryTitle || products[0].category?.level3 || slug;

    // گروه‌بندی بر اساس source.tableName
    const grouped = {};

    products.forEach((product) => {
      const groupKey = product.source?.tableName || product.factory || "سایر";

      if (!grouped[groupKey]) {
        grouped[groupKey] = {
          tableName: groupKey,
          factory: product.factory || "",
          rows: [],
        };
      }

      const row = {
        _id: product._id.toString(),
        name: product.name,
        slug: product.slug,
        size: product.size || "",
        thickness: product.thickness || "",
        width: product.width || "",
        length: product.length || "",
        weight: product.weight || "",
        standard: product.standard || "",
        grade: product.grade || "",
        alloy: product.alloy || "",
        state: product.state || "",
        color: product.color || "",
        mode: product.mode || "",
        place: product.place || "",
        unit: product.unit || "کیلوگرم",
        factory: product.factory || "",

        // قیمت: اگر priceOverride وجود داشت، از آن استفاده کن
        price:
          product.priceOverride != null
            ? product.priceOverride
            : product.price || 0,
        scraped_price: product.price || 0,
        priceStr:
          product.priceOverride != null
            ? product.priceOverride.toLocaleString("fa-IR")
            : product.priceStr || "0",
        priceUnit: product.priceUnit || "تومان",
        isPriceOverridden: product.priceOverride != null,

        extra_info: product.extra_info || {},
        priceUpdatedAt: product.priceUpdatedAt,
      };

      grouped[groupKey].rows.push(row);
    });

    const tables = Object.values(grouped);

    console.log(
      `   ✅ ${tables.length} جدول با مجموع ${products.length} ردیف ارسال شد`,
    );

    res.json({
      success: true,
      categoryTitle,
      categorySlug: slug,
      totalProducts: products.length,
      totalTables: tables.length,
      tables,
    });
  } catch (err) {
    console.error("❌ خطا در /slug/:slug:", err.message);
    res.status(500).json({
      success: false,
      message: "خطای سرور",
      error: err.message,
    });
  }
});

// ============================================================
//  GET /api/products/categories
//  (نسخه ساده‌تر - برای منو و سایدبار)
// ============================================================
router.get("/categories", async (req, res) => {
  try {
    const categories = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: "$categorySlug",
          title: { $first: "$categoryTitle" },
          level1: { $first: "$category.level1" },
          level2: { $first: "$category.level2" },
          level3: { $first: "$category.level3" },
          count: { $sum: 1 },
        },
      },
      { $sort: { level1: 1, level2: 1, title: 1 } },
    ]);

    res.json({
      success: true,
      total: categories.length,
      categories: categories.map((cat) => ({
        categorySlug: cat._id,
        title: cat.title,
        level1: cat.level1,
        level2: cat.level2,
        level3: cat.level3,
        productCount: cat.count,
      })),
    });
  } catch (err) {
    console.error("❌ خطا در /categories:", err.message);
    res.status(500).json({ success: false, message: "خطای سرور" });
  }
});

// ============================================================
//  PATCH /api/products/:id/price-override
//  ویرایش قیمت توسط ادمین
// ============================================================
router.patch("/:id/price-override", protect, admin, async (req, res) => {
  try {
    const { id } = req.params;
    const { priceOverride } = req.body;

    console.log(`📝 ویرایش قیمت محصول ${id} توسط ${req.user?.email}`);
    console.log(
      `   📦 مقدار دریافتی priceOverride:`,
      priceOverride,
      `(نوع: ${typeof priceOverride})`,
    );

    // اعتبارسنجی ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "شناسه محصول نامعتبر است",
      });
    }

    // بررسی وجود محصول قبل از آپدیت
    const existingProduct = await Product.findById(id);
    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "محصول یافت نشد",
      });
    }

    let update;

    // حالت ۱: حذف override (بازگشت به قیمت اتوماتیک)
    if (
      priceOverride === null ||
      priceOverride === undefined ||
      priceOverride === 0 ||
      priceOverride === "" ||
      priceOverride === "null"
    ) {
      update = {
        $unset: { priceOverride: 1 },
        $set: { priceUpdatedAt: new Date() },
      };
      console.log(`   🔄 حذف priceOverride (بازگشت به قیمت اتوماتیک)`);
    }
    // حالت ۲: ذخیره قیمت دستی جدید
    else {
      const numericPrice = Number(priceOverride);

      if (isNaN(numericPrice) || numericPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "قیمت باید عددی مثبت باشد",
        });
      }

      update = {
        $set: {
          priceOverride: numericPrice,
          priceUpdatedAt: new Date(),
        },
      };
      console.log(`   💰 قیمت جدید: ${numericPrice}`);
    }

    const product = await Product.findByIdAndUpdate(id, update, { new: true });

    const isOverridden = product.priceOverride != null;

    console.log(
      `   ✅ ذخیره شد. priceOverride: ${product.priceOverride}, price: ${product.price}`,
    );

    res.json({
      success: true,
      message: isOverridden
        ? `قیمت دستی ${product.priceOverride.toLocaleString("fa-IR")} تومان ذخیره شد`
        : "قیمت به حالت اتوماتیک بازگشت",
      product: {
        _id: product._id,
        name: product.name,
        price: product.price,
        priceOverride: product.priceOverride || null,
        effectivePrice: isOverridden ? product.priceOverride : product.price,
        isPriceOverridden: isOverridden,
      },
    });
  } catch (err) {
    console.error("❌ خطا در price-override:", err.message, err.stack);
    res.status(500).json({
      success: false,
      message: "خطای سرور در ذخیره قیمت",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
});

// ============================================================
//  روت‌های CRUD عمومی (از Controller)
//  ⚠️  این‌ها باید آخر باشند چون :id با slug و بقیه تداخل می‌کند
// ============================================================

// GET  /api/products      → لیست با فیلتر/سرچ/صفحه‌بندی (برای صفحه درخواست قیمت)
router.get("/", getProducts);

// GET  /api/products/:id  → جزئیات یک محصول
router.get("/:id", getProductById);

// POST /api/products      → ساخت محصول جدید (Admin)
router.post("/", protect, admin, createProduct);

// PUT  /api/products/:id  → بروزرسانی محصول (Admin)
router.put("/:id", protect, admin, updateProduct);

// DELETE /api/products/:id → حذف محصول (Admin)
router.delete("/:id", protect, admin, deleteProduct);

module.exports = router;
