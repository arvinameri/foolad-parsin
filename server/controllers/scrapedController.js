// server/controllers/scrapedController.js
const { Op } = require("sequelize");
const ScrapedPage = require("../models/ScrapedPage");
const ScrapedTable = require("../models/ScrapedTable");
const ScrapedRow = require("../models/ScrapedRow");

// ============================================
// Helper Functions
// ============================================

/**
 * تبدیل نام فارسی به slug
 */
const generateSlug = (name) => {
  const slugMap = {
    میلگرد: "rebar",
    تیرآهن: "beam",
    نبشی: "angle",
    ناودانی: "channel",
    پروفیل: "profile",
    ورق: "sheet",
    لوله: "pipe",
    قوطی: "box",
    سیم: "wire",
    توری: "mesh",
    صنعتی: "industrial",
    ساختمانی: "construction",
    گالوانیزه: "galvanized",
    استیل: "steel",
    آلومینیوم: "aluminum",
  };

  let slug = name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\u0600-\u06FFa-z0-9-]/g, "");

  // تبدیل کلمات فارسی به انگلیسی
  Object.entries(slugMap).forEach(([fa, en]) => {
    slug = slug.replace(new RegExp(fa, "g"), en);
  });

  return slug || "item-" + Date.now();
};

/**
 * فرمت قیمت به فارسی
 */
const formatPrice = (price) => {
  if (!price) return null;
  const numPrice = parseInt(price.toString().replace(/[^0-9]/g, ""));
  if (isNaN(numPrice)) return price;
  return numPrice.toLocaleString("fa-IR") + " تومان";
};

/**
 * استخراج آیکون بر اساس نام
 */
const getIconForCategory = (name) => {
  const iconMap = {
    میلگرد: "🔩",
    تیرآهن: "🏗️",
    نبشی: "📐",
    ناودانی: "📏",
    پروفیل: "🔲",
    ورق: "📄",
    لوله: "🔧",
    قوطی: "📦",
    سیم: "🧵",
    توری: "🕸️",
    مس: "🟠",
    آلومینیوم: "⚪",
    استیل: "⚙️",
  };

  for (const [key, icon] of Object.entries(iconMap)) {
    if (name.includes(key)) return icon;
  }
  return "📊";
};

// ============================================
// Main Controller Methods
// ============================================

/**
 * دریافت منوی سایت - ساختار درختی دسته‌بندی‌ها
 * GET /api/scraped/menu
 */
exports.getMenu = async (req, res) => {
  try {
    const pages = await ScrapedPage.findAll({
      attributes: [
        "id",
        "name",
        "slug",
        "parent_id",
        "icon",
        "product_count",
        "is_size_category",
      ],
      where: { status: "active" },
      order: [
        ["sort_order", "ASC"],
        ["name", "ASC"],
      ],
      raw: true,
    });

    // ساخت ساختار درختی
    const buildTree = (items, parentId = null) => {
      return items
        .filter((item) => item.parent_id === parentId)
        .map((item) => ({
          id: item.id,
          name: item.name,
          slug: item.slug,
          icon: item.icon || getIconForCategory(item.name),
          count: item.product_count || 0,
          isSize: item.is_size_category || false,
          children: buildTree(items, item.id),
        }));
    };

    const menu = buildTree(pages);

    res.json({
      success: true,
      data: menu,
      total: pages.length,
    });
  } catch (error) {
    console.error("Error in getMenu:", error);
    res.status(500).json({
      success: false,
      message: "خطا در دریافت منو",
      error: error.message,
    });
  }
};

/**
 * دریافت داده‌های صفحه اصلی
 * GET /api/scraped/home
 */
exports.getHomeData = async (req, res) => {
  try {
    // دسته‌بندی‌های اصلی (بدون والد)
    const mainCategories = await ScrapedPage.findAll({
      where: {
        parent_id: null,
        status: "active",
      },
      attributes: [
        "id",
        "name",
        "slug",
        "icon",
        "description",
        "product_count",
      ],
      order: [["sort_order", "ASC"]],
      limit: 12,
    });

    // آخرین به‌روزرسانی‌ها
    const recentUpdates = await ScrapedTable.findAll({
      include: [
        {
          model: ScrapedPage,
          as: "page",
          attributes: ["name", "slug"],
        },
      ],
      order: [["updated_at", "DESC"]],
      limit: 10,
    });

    // نمونه قیمت‌ها برای هر دسته اصلی
    const featuredPrices = [];
    for (const cat of mainCategories.slice(0, 6)) {
      const table = await ScrapedTable.findOne({
        where: { page_id: cat.id },
        include: [
          {
            model: ScrapedRow,
            as: "rows",
            limit: 3,
          },
        ],
      });
      if (table) {
        featuredPrices.push({
          category: cat.name,
          slug: cat.slug,
          icon: cat.icon,
          table: {
            name: table.name,
            headers: table.headers,
            rows: table.rows?.map((r) => r.data) || [],
          },
        });
      }
    }

    // آمار کلی
    const stats = {
      totalCategories: await ScrapedPage.count(),
      totalTables: await ScrapedTable.count(),
      totalRows: await ScrapedRow.count(),
      lastUpdate: recentUpdates[0]?.updated_at || new Date(),
    };

    res.json({
      success: true,
      data: {
        categories: mainCategories,
        recentUpdates: recentUpdates.map((u) => ({
          id: u.id,
          name: u.name,
          page: u.page?.name,
          slug: u.page?.slug,
          updatedAt: u.updated_at,
        })),
        featuredPrices,
        stats,
      },
    });
  } catch (error) {
    console.error("Error in getHomeData:", error);
    res.status(500).json({
      success: false,
      message: "خطا در دریافت داده‌های صفحه اصلی",
      error: error.message,
    });
  }
};

/**
 * دریافت داده‌های یک صفحه قیمت - اصلی‌ترین API
 * GET /api/scraped/page/:slug
 * GET /api/scraped/category/:slug
 */
exports.getPageData = async (req, res) => {
  try {
    const { slug } = req.params;

    // پیدا کردن صفحه
    const page = await ScrapedPage.findOne({
      where: {
        slug,
        status: "active",
      },
    });

    if (!page) {
      return res.status(404).json({
        success: false,
        message: `صفحه‌ای با شناسه "${slug}" یافت نشد`,
      });
    }

    // زیردسته‌بندی‌ها
    const children = await ScrapedPage.findAll({
      where: {
        parent_id: page.id,
        status: "active",
      },
      attributes: [
        "id",
        "name",
        "slug",
        "icon",
        "description",
        "product_count",
        "is_size_category",
        "size_value",
      ],
      order: [
        ["sort_order", "ASC"],
        ["name", "ASC"],
      ],
    });

    // زیردسته‌های سایز (مثل میلگرد ۱۰، میلگرد ۱۲)
    const sizeFilters = children
      .filter((c) => c.is_size_category)
      .map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        size: c.size_value,
      }));

    // زیردسته‌های معمولی
    const subCategories = children
      .filter((c) => !c.is_size_category)
      .map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        icon: c.icon || getIconForCategory(c.name),
        description: c.description,
        count: c.product_count || 0,
      }));

    // جداول این صفحه
    const tables = await ScrapedTable.findAll({
      where: { page_id: page.id },
      include: [
        {
          model: ScrapedRow,
          as: "rows",
          order: [["sort_order", "ASC"]],
        },
      ],
      order: [["sort_order", "ASC"]],
    });

    // Breadcrumb - مسیر ناوبری
    const breadcrumb = [];
    let currentPage = page;
    while (currentPage) {
      breadcrumb.unshift({
        name: currentPage.name,
        slug: currentPage.slug,
      });
      if (currentPage.parent_id) {
        currentPage = await ScrapedPage.findByPk(currentPage.parent_id);
      } else {
        currentPage = null;
      }
    }
    breadcrumb.unshift({ name: "خانه", slug: "" });

    // فرمت جداول برای خروجی
    const formattedTables = tables.map((table) => ({
      id: table.id,
      name: table.name,
      headers: table.headers || [],
      rows: (table.rows || []).map((row, idx) => ({
        ...row.data,
        _index: idx + 1,
        _id: row.id,
      })),
      rowCount: table.rows?.length || 0,
      updatedAt: table.updated_at,
    }));

    res.json({
      success: true,
      data: {
        page: {
          id: page.id,
          name: page.name,
          slug: page.slug,
          description: page.description,
          icon: page.icon || getIconForCategory(page.name),
          sourceUrl: page.source_url,
          updatedAt: page.updated_at,
        },
        breadcrumb,
        subCategories,
        sizeFilters,
        tables: formattedTables,
        meta: {
          title: page.meta_title || `قیمت ${page.name}`,
          description:
            page.meta_description || `آخرین قیمت‌های ${page.name} در بازار آهن`,
          keywords: page.meta_keywords,
        },
      },
    });
  } catch (error) {
    console.error("Error in getPageData:", error);
    res.status(500).json({
      success: false,
      message: "خطا در دریافت داده‌های صفحه",
      error: error.message,
    });
  }
};

/**
 * جستجوی محصولات
 * GET /api/scraped/search?q=میلگرد
 */
exports.searchProducts = async (req, res) => {
  try {
    const { q, limit = 20 } = req.query;

    if (!q || q.length < 2) {
      return res.json({
        success: true,
        data: [],
        message: "حداقل ۲ کاراکتر وارد کنید",
      });
    }

    // جستجو در صفحات
    const pages = await ScrapedPage.findAll({
      where: {
        [Op.or]: [
          { name: { [Op.like]: `%${q}%` } },
          { description: { [Op.like]: `%${q}%` } },
        ],
        status: "active",
      },
      attributes: ["id", "name", "slug", "icon"],
      limit: Math.min(parseInt(limit), 50),
    });

    // جستجو در جداول
    // ادامه از جایی که قطع شده بود...

    const tables = await ScrapedTable.findAll({
      where: {
        name: { [Op.like]: `%${q}%` },
      },
      include: [
        {
          model: ScrapedPage,
          as: "page",
          attributes: ["name", "slug"],
        },
      ],
      limit: Math.min(parseInt(limit), 30),
    });

    // جستجو در ردیف‌های جداول
    const rows = await ScrapedRow.findAll({
      where: {
        [Op.or]: [{ data: { [Op.like]: `%${q}%` } }],
      },
      include: [
        {
          model: ScrapedTable,
          as: "table",
          include: [
            {
              model: ScrapedPage,
              as: "page",
              attributes: ["name", "slug"],
            },
          ],
        },
      ],
      limit: Math.min(parseInt(limit), 30),
    });

    // ترکیب نتایج
    const results = [
      ...pages.map((p) => ({
        type: "category",
        id: p.id,
        name: p.name,
        slug: p.slug,
        icon: p.icon || getIconForCategory(p.name),
        url: `/prices/${p.slug}`,
      })),
      ...tables.map((t) => ({
        type: "table",
        id: t.id,
        name: t.name,
        category: t.page?.name,
        slug: t.page?.slug,
        url: `/prices/${t.page?.slug}#table-${t.id}`,
      })),
      ...rows.slice(0, 10).map((r) => ({
        type: "product",
        id: r.id,
        name: Object.values(r.data || {})[1] || "محصول",
        table: r.table?.name,
        category: r.table?.page?.name,
        slug: r.table?.page?.slug,
        price: r.data?.["قیمت (تومان)"] || r.data?.قیمت,
        url: `/prices/${r.table?.page?.slug}#row-${r.id}`,
      })),
    ];

    res.json({
      success: true,
      data: results,
      total: results.length,
      query: q,
    });
  } catch (error) {
    console.error("Error in searchProducts:", error);
    res.status(500).json({
      success: false,
      message: "خطا در جستجو",
      error: error.message,
    });
  }
};

/**
 * دریافت لیست همه دسته‌بندی‌ها
 * GET /api/scraped/categories
 */
exports.getAllCategories = async (req, res) => {
  try {
    const { parent_id, status = "active" } = req.query;

    const where = { status };
    if (parent_id !== undefined) {
      where.parent_id = parent_id === "null" ? null : parent_id;
    }

    const categories = await ScrapedPage.findAll({
      where,
      attributes: [
        "id",
        "name",
        "slug",
        "parent_id",
        "icon",
        "description",
        "product_count",
        "is_size_category",
        "size_value",
        "sort_order",
        "created_at",
        "updated_at",
      ],
      order: [
        ["sort_order", "ASC"],
        ["name", "ASC"],
      ],
    });

    res.json({
      success: true,
      data: categories,
      total: categories.length,
    });
  } catch (error) {
    console.error("Error in getAllCategories:", error);
    res.status(500).json({
      success: false,
      message: "خطا در دریافت دسته‌بندی‌ها",
      error: error.message,
    });
  }
};

/**
 * دریافت یک جدول خاص با ID
 * GET /api/scraped/table/:id
 */
exports.getTableById = async (req, res) => {
  try {
    const { id } = req.params;

    const table = await ScrapedTable.findByPk(id, {
      include: [
        {
          model: ScrapedPage,
          as: "page",
          attributes: ["id", "name", "slug"],
        },
        {
          model: ScrapedRow,
          as: "rows",
          order: [["sort_order", "ASC"]],
        },
      ],
    });

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "جدول یافت نشد",
      });
    }

    res.json({
      success: true,
      data: {
        id: table.id,
        name: table.name,
        headers: table.headers,
        rows: table.rows.map((row, idx) => ({
          ...row.data,
          _index: idx + 1,
          _id: row.id,
        })),
        page: table.page,
        updatedAt: table.updated_at,
      },
    });
  } catch (error) {
    console.error("Error in getTableById:", error);
    res.status(500).json({
      success: false,
      message: "خطا در دریافت جدول",
      error: error.message,
    });
  }
};

/**
 * دریافت آمار کلی سیستم
 * GET /api/scraped/stats
 */
exports.getStats = async (req, res) => {
  try {
    const [totalPages, totalTables, totalRows, activePages, lastUpdate] =
      await Promise.all([
        ScrapedPage.count(),
        ScrapedTable.count(),
        ScrapedRow.count(),
        ScrapedPage.count({ where: { status: "active" } }),
        ScrapedTable.findOne({
          order: [["updated_at", "DESC"]],
          attributes: ["updated_at"],
        }),
      ]);

    // دسته‌بندی‌های پربازدید (با بیشترین تعداد محصول)
    const topCategories = await ScrapedPage.findAll({
      where: {
        status: "active",
        parent_id: null,
      },
      attributes: ["id", "name", "slug", "icon", "product_count"],
      order: [["product_count", "DESC"]],
      limit: 10,
    });

    // آخرین به‌روزرسانی‌ها
    const recentUpdates = await ScrapedTable.findAll({
      include: [
        {
          model: ScrapedPage,
          as: "page",
          attributes: ["name", "slug"],
        },
      ],
      attributes: ["id", "name", "updated_at"],
      order: [["updated_at", "DESC"]],
      limit: 5,
    });

    res.json({
      success: true,
      data: {
        overview: {
          totalPages,
          totalTables,
          totalRows,
          activePages,
          lastUpdate: lastUpdate?.updated_at || null,
        },
        topCategories: topCategories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          icon: c.icon || getIconForCategory(c.name),
          count: c.product_count || 0,
        })),
        recentUpdates: recentUpdates.map((u) => ({
          id: u.id,
          name: u.name,
          page: u.page?.name,
          slug: u.page?.slug,
          updatedAt: u.updated_at,
        })),
      },
    });
  } catch (error) {
    console.error("Error in getStats:", error);
    res.status(500).json({
      success: false,
      message: "خطا در دریافت آمار",
      error: error.message,
    });
  }
};

/**
 * به‌روزرسانی تعداد محصولات یک دسته‌بندی
 * این متد معمولاً از طریق cron job فراخوانی می‌شود
 */
exports.updateProductCounts = async (req, res) => {
  try {
    const pages = await ScrapedPage.findAll({
      attributes: ["id"],
    });

    let updated = 0;

    for (const page of pages) {
      const count = await ScrapedTable.count({
        where: { page_id: page.id },
      });

      await ScrapedPage.update(
        { product_count: count },
        { where: { id: page.id } },
      );

      updated++;
    }

    res.json({
      success: true,
      message: `تعداد محصولات ${updated} دسته‌بندی به‌روزرسانی شد`,
      updated,
    });
  } catch (error) {
    console.error("Error in updateProductCounts:", error);
    res.status(500).json({
      success: false,
      message: "خطا در به‌روزرسانی تعداد محصولات",
      error: error.message,
    });
  }
};

/**
 * دریافت صفحات مرتبط (related pages)
 * برای نمایش در sidebar یا پایین صفحه
 */
exports.getRelatedPages = async (req, res) => {
  try {
    const { slug, limit = 6 } = req.query;

    const currentPage = await ScrapedPage.findOne({
      where: { slug },
    });

    if (!currentPage) {
      return res.status(404).json({
        success: false,
        message: "صفحه یافت نشد",
      });
    }

    // صفحات هم‌سطح (با همان parent)
    const relatedPages = await ScrapedPage.findAll({
      where: {
        parent_id: currentPage.parent_id,
        id: { [Op.ne]: currentPage.id },
        status: "active",
      },
      attributes: [
        "id",
        "name",
        "slug",
        "icon",
        "description",
        "product_count",
      ],
      limit: parseInt(limit),
      order: [["product_count", "DESC"]],
    });

    res.json({
      success: true,
      data: relatedPages.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        icon: p.icon || getIconForCategory(p.name),
        description: p.description,
        count: p.product_count || 0,
        url: `/prices/${p.slug}`,
      })),
    });
  } catch (error) {
    console.error("Error in getRelatedPages:", error);
    res.status(500).json({
      success: false,
      message: "خطا در دریافت صفحات مرتبط",
      error: error.message,
    });
  }
};

/**
 * export excel یا CSV از یک جدول
 * GET /api/scraped/export/:tableId?format=csv
 */
exports.exportTable = async (req, res) => {
  try {
    const { tableId } = req.params;
    const { format = "csv" } = req.query;

    const table = await ScrapedTable.findByPk(tableId, {
      include: [
        {
          model: ScrapedRow,
          as: "rows",
          order: [["sort_order", "ASC"]],
        },
      ],
    });

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "جدول یافت نشد",
      });
    }

    if (format === "csv") {
      // CSV Export
      const headers = table.headers.join(",");
      const rows = table.rows
        .map((row) => table.headers.map((h) => row.data[h] || "").join(","))
        .join("\n");

      const csv = `${headers}\n${rows}`;

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${table.name}.csv"`,
      );
      res.send("\uFEFF" + csv); // BOM for UTF-8
    } else if (format === "json") {
      // JSON Export
      const data = table.rows.map((row) => row.data);

      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${table.name}.json"`,
      );
      res.json(data);
    } else {
      res.status(400).json({
        success: false,
        message: "فرمت نامعتبر. فرمت‌های مجاز: csv, json",
      });
    }
  } catch (error) {
    console.error("Error in exportTable:", error);
    res.status(500).json({
      success: false,
      message: "خطا در export جدول",
      error: error.message,
    });
  }
};

// ============================================
// Export همه متدها
// ============================================

module.exports = exports;
