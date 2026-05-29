// server/controllers/productController.js
const asyncHandler = require("express-async-handler");
const Product = require("../models/Product");

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all products (filter, sort, pagination, search, categorySlug)
// @route   GET /api/products
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const getProducts = asyncHandler(async (req, res) => {
  const reqQuery = { ...req.query };

  // فیلدهایی که باید از کوئری دیتابیس حذف شوند
  const removeFields = [
    "select",
    "sort",
    "page",
    "limit",
    "search",
    "factory",
    "size",
    "thickness",
    "grade",
    "standard",
    "categorySlug",
  ];
  removeFields.forEach((param) => delete reqQuery[param]);

  // تبدیل عملگرهای فیلتر به فرمت مانگوس
  let queryStr = JSON.stringify(reqQuery);
  queryStr = queryStr.replace(
    /\b(gt|gte|lt|lte|in)\b/g,
    (match) => `$${match}`,
  );
  let queryObj = JSON.parse(queryStr);

  // فقط محصولات فعال نمایش داده شوند
  if (queryObj.isActive === undefined) {
    queryObj.isActive = true;
  }

  // ─── فیلتر بر اساس categorySlug ───
  if (req.query.categorySlug) {
    queryObj.categorySlug = req.query.categorySlug;
  }

  // ─── فیلتر بر اساس کارخانه (دقیق) ───
  if (req.query.factory) {
    queryObj.factory = req.query.factory;
  }

  // ─── فیلتر بر اساس سایز (دقیق) ───
  if (req.query.size) {
    queryObj.size = req.query.size;
  }

  // ─── فیلتر بر اساس ضخامت (دقیق) ───
  if (req.query.thickness) {
    queryObj.thickness = req.query.thickness;
  }

  // ─── فیلتر بر اساس گرید (دقیق) ───
  if (req.query.grade) {
    queryObj.grade = req.query.grade;
  }

  // ─── فیلتر بر اساس استاندارد (شامل شود) ───
  if (req.query.standard) {
    queryObj.standard = { $regex: req.query.standard, $options: "i" };
  }

  // ─── جستجوی متنی پیشرفته ───
  if (req.query.search) {
    const searchTerm = req.query.search.trim();
    const regex = { $regex: searchTerm, $options: "i" };
    queryObj.$or = [
      { name: regex },
      { factory: regex },
      { size: regex },
      { thickness: regex },
      { grade: regex },
      { standard: regex },
      { categoryTitle: regex },
      { "category.level2": regex },
      { alloy: regex },
    ];
  }

  // ─── شمارش کل نتایج ───
  const total = await Product.countDocuments(queryObj);

  // ─── ساخت کوئری ───
  let query = Product.find(queryObj);

  // انتخاب فیلدهای خاص
  if (req.query.select) {
    const fields = req.query.select.split(",").join(" ");
    query = query.select(fields);
  }

  // مرتب‌سازی
  if (req.query.sort) {
    const sortBy = req.query.sort.split(",").join(" ");
    query = query.sort(sortBy);
  } else {
    query = query.sort({ factory: 1, size: 1 });
  }

  // صفحه‌بندی
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 50;
  const startIndex = (page - 1) * limit;

  query = query.skip(startIndex).limit(limit);

  const products = await query.lean();

  res.status(200).json({
    success: true,
    count: products.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: products,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all unique category slugs (for dynamic navigation)
// @route   GET /api/products/category-slugs
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const getCategorySlugs = asyncHandler(async (req, res) => {
  const slugs = await Product.aggregate([
    { $match: { isActive: true, categorySlug: { $ne: "" } } },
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
    { $sort: { level1: 1, level2: 1, _id: 1 } },
    {
      $project: {
        _id: 0,
        slug: "$_id",
        title: 1,
        level1: 1,
        level2: 1,
        level3: 1,
        count: 1,
      },
    },
  ]);

  res.status(200).json({
    success: true,
    count: slugs.length,
    data: slugs,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get filter options (factories, sizes, etc.) for dropdowns
// @route   GET /api/products/filter-options
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const getFilterOptions = asyncHandler(async (req, res) => {
  const { categorySlug } = req.query;

  // فیلتر پایه: فقط محصولات فعال
  const match = { isActive: true };
  if (categorySlug) {
    match.categorySlug = categorySlug;
  }

  const [factories, sizes, thicknesses, grades, standards] = await Promise.all([
    Product.distinct("factory", { ...match, factory: { $nin: [null, ""] } }),
    Product.distinct("size", { ...match, size: { $nin: [null, ""] } }),
    Product.distinct("thickness", {
      ...match,
      thickness: { $nin: [null, ""] },
    }),
    Product.distinct("grade", { ...match, grade: { $nin: [null, ""] } }),
    Product.distinct("standard", { ...match, standard: { $nin: [null, ""] } }),
  ]);

  // مرتب‌سازی هوشمند سایز (عددی اول، بعد متنی)
  const smartSort = (arr) => {
    return arr.filter(Boolean).sort((a, b) => {
      const na = parseFloat(a);
      const nb = parseFloat(b);
      if (!isNaN(na) && !isNaN(nb)) return na - nb;
      if (!isNaN(na)) return -1;
      if (!isNaN(nb)) return 1;
      return String(a).localeCompare(String(b), "fa");
    });
  };

  res.status(200).json({
    success: true,
    data: {
      factories: factories
        .filter(Boolean)
        .sort((a, b) => String(a).localeCompare(String(b), "fa")),
      sizes: smartSort(sizes),
      thicknesses: smartSort(thicknesses),
      grades: grades.filter(Boolean).sort(),
      standards: standards.filter(Boolean).sort(),
    },
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Quick search products (for autocomplete / live search)
// @route   GET /api/products/search
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const searchProducts = asyncHandler(async (req, res) => {
  const { q, categorySlug, limit: rawLimit } = req.query;
  const limit = Math.min(parseInt(rawLimit, 10) || 15, 50);

  if (!q || q.trim().length < 1) {
    return res
      .status(200)
      .json({ success: true, count: 0, data: [], categories: [] });
  }

  const searchTerm = q.trim();

  // ─── استراتژی ۱: اگر عدد خالص بود → سرچ دقیق در size ───
  const isNumeric = /^\d+(\.\d+)?$/.test(searchTerm);

  // ─── استراتژی ۲: ساخت regex برای فیلدهای مختلف ───
  // از کاراکترهای خاص regex محافظت می‌کنیم
  const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(escaped, "i");

  // ─── ساخت شرط‌های OR ───
  const orConditions = [
    { name: regex },
    { factory: regex },
    { categoryTitle: regex },
    { "category.level1": regex },
    { "category.level2": regex },
    { "category.level3": regex },
    { grade: regex },
    { standard: regex },
    { alloy: regex },
    { state: regex },
    { color: regex },
    { thickness: regex },
    { width: regex },
    { length: regex },
    { weight: regex },
    { mode: regex },
    { place: regex },
    { priceStr: regex },
  ];

  // اگر عدد بود، سرچ دقیق‌تر در size
  if (isNumeric) {
    orConditions.push({ size: searchTerm });
    orConditions.push({ size: regex });
  } else {
    orConditions.push({ size: regex });
  }

  const filter = {
    isActive: true,
    $or: orConditions,
  };

  if (categorySlug) {
    filter.categorySlug = categorySlug;
  }

  // ─── اجرای موازی: محصولات + دسته‌بندی‌های مرتبط ───
  const [products, categoryAgg] = await Promise.all([
    Product.find(filter)
      .select(
        "name slug factory size thickness grade standard unit weight price priceOverride priceStr categorySlug categoryTitle category",
      )
      .limit(limit)
      .sort({ price: -1, factory: 1, size: 1 })
      .lean(),

    // پیدا کردن دسته‌بندی‌های مرتبط با نتایج
    Product.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$categorySlug",
          title: { $first: "$categoryTitle" },
          level1: { $first: "$category.level1" },
          level2: { $first: "$category.level2" },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $project: {
          _id: 0,
          slug: "$_id",
          title: 1,
          level1: 1,
          level2: 1,
          count: 1,
        },
      },
    ]),
  ]);

  // ─── محاسبه تعداد کل (بدون limit) ───
  const totalCount = await Product.countDocuments(filter);

  res.status(200).json({
    success: true,
    count: products.length,
    total: totalCount,
    data: products,
    categories: categoryAgg,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get products grouped by factory
// @route   GET /api/products/by-factory
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const getProductsByFactory = asyncHandler(async (req, res) => {
  const { categorySlug, categoryId } = req.query;
  let categoryFilter = { isActive: true };

  if (categorySlug) {
    categoryFilter.categorySlug = categorySlug;
  } else if (categoryId) {
    categoryFilter.category = categoryId;
  } else {
    return res.status(400).json({
      success: false,
      message: "ارسال categorySlug یا categoryId الزامی است",
    });
  }

  const products = await Product.find(categoryFilter)
    .sort({ factory: 1, size: 1 })
    .lean();

  const grouped = products.reduce((acc, product) => {
    const key = product.factory || "نامشخص";
    if (!acc[key]) acc[key] = [];
    acc[key].push(product);
    return acc;
  }, {});

  res.status(200).json({
    success: true,
    factory_count: Object.keys(grouped).length,
    total_products: products.length,
    data: grouped,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("محصول مورد نظر یافت نشد");
  }

  res.status(200).json({
    success: true,
    data: product,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Create a new product
// @route   POST /api/products
// @access  Private/Admin
// ─────────────────────────────────────────────────────────────────────────────
const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);

  res.status(201).json({
    success: true,
    data: product,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
// ─────────────────────────────────────────────────────────────────────────────
const updateProduct = asyncHandler(async (req, res) => {
  let product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("محصول مورد نظر برای بروزرسانی یافت نشد");
  }

  product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: product,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
// ─────────────────────────────────────────────────────────────────────────────
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("محصول مورد نظر برای حذف یافت نشد");
  }

  await product.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
    message: "محصول با موفقیت حذف شد",
  });
});

module.exports = {
  getProducts,
  getCategorySlugs,
  getFilterOptions,
  searchProducts,
  getProductsByFactory,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
