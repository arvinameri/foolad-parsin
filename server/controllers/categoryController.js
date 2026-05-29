// server/controllers/categoryController.js
const asyncHandler = require("express-async-handler");
const Category = require("../models/Category");

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
const getCategories = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status;
  }

  // دریافت دسته‌بندی‌ها + والدین
  const categories = await Category.find(filter)
    .populate("parentCategory", "name slug") // آپدیت نام بر اساس مدل شما
    .sort("createdAt");

  res.json(categories);
});

// @desc    Get single category by ID or Slug
// @route   GET /api/categories/:id
// @access  Public
const getCategory = asyncHandler(async (req, res) => {
  const isObjectId = req.params.id.match(/^[0-9a-fA-F]{24}$/);
  const query = isObjectId ? { _id: req.params.id } : { slug: req.params.id };

  const category = await Category.findOne(query).populate("parentCategory");

  if (category) {
    res.json(category);
  } else {
    res.status(404);
    throw new Error("Category not found");
  }
});

// @desc    Create a category
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = asyncHandler(async (req, res) => {
  const { name, parentCategory, description, icon, isActive } = req.body;

  // چک تکراری بودن نام
  const categoryExists = await Category.findOne({ name });
  if (categoryExists) {
    res.status(400);
    throw new Error("Category already exists");
  }

  // تولید slug از نام
  const slug = name
    .replace(/\s+/g, "-")
    .replace(/[^\u0600-\u06FFa-zA-Z0-9\-]/g, "")
    .toLowerCase();

  // آماده‌سازی دیتا
  const categoryData = {
    name,
    slug,
    parentCategory: parentCategory || null,
    description,
    icon,
    isActive: isActive !== undefined ? isActive : true,
  };

  const category = await Category.create(categoryData);
  res.status(201).json(category);
});

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = asyncHandler(async (req, res) => {
  // 1. پیدا کردن دسته
  let category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error("Category not found");
  }

  // 2. جلوگیری از Cyclic Reference (پدرِ خودش شدن)
  if (
    req.body.parentCategory &&
    req.body.parentCategory.toString() === category._id.toString()
  ) {
    res.status(400);
    throw new Error("A category cannot be its own parent");
  }

  // 3. آپدیت فیلدها
  category.name = req.body.name || category.name;
  if (req.body.name) {
    category.slug = req.body.name
      .replace(/\s+/g, "-")
      .replace(/[^\u0600-\u06FFa-zA-Z0-9\-]/g, "")
      .toLowerCase();
  }
  category.description =
    req.body.description !== undefined
      ? req.body.description
      : category.description;
  category.icon = req.body.icon !== undefined ? req.body.icon : category.icon;
  category.isActive =
    req.body.isActive !== undefined ? req.body.isActive : category.isActive;

  // هندل کردن parentCategory (ممکن است null شود)
  if (req.body.parentCategory !== undefined) {
    category.parentCategory = req.body.parentCategory || null;
  }

  // 4. ذخیره نهایی
  const updatedCategory = await category.save();

  res.json(updatedCategory);
});

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (category) {
    await category.deleteOne();
    res.json({ message: "Category removed" });
  } else {
    res.status(404);
    throw new Error("Category not found");
  }
});

module.exports = {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};
