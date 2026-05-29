// مسیر فایل: server/controllers/pageController.js
import asyncHandler from "express-async-handler";
import Page from "../models/Page.js"; // ایمپورت مدل جدید

// @desc    Get all pages (List view for Admin)
// @route   GET /api/pages
// @access  Private/Admin (Public for now if needed, but usually Admin)
const getPages = asyncHandler(async (req, res) => {
  // مرتب‌سازی بر اساس تاریخ ایجاد (جدیدترین اول)
  const pages = await Page.find({}).sort("-created_date");
  res.json(pages);
});

// @desc    Get page by Slug (Public view)
// @route   GET /api/pages/:slug
// @access  Public
const getPageBySlug = asyncHandler(async (req, res) => {
  const page = await Page.findOne({
    slug: req.params.slug,
    status: "published", // فقط صفحات منتشر شده برای عموم قابل دیدن هستند
  });

  if (page) {
    res.json(page);
  } else {
    res.status(404);
    throw new Error("Page not found");
  }
});

// @desc    Create a new page
// @route   POST /api/pages
// @access  Private/Admin
const createPage = asyncHandler(async (req, res) => {
  const {
    title,
    title_fa,
    title_ar,
    slug,
    content,
    content_fa,
    content_ar,
    page_type,
    status,
    meta_title,
    meta_description,
    meta_keywords,
  } = req.body;

  // بررسی تکراری بودن اسلاگ
  const pageExists = await Page.findOne({ slug });
  if (pageExists) {
    res.status(400);
    throw new Error(
      "This URL Slug is already taken. Please choose another one.",
    );
  }

  const page = await Page.create({
    title,
    title_fa,
    title_ar,
    slug,
    content,
    content_fa,
    content_ar,
    page_type,
    status,
    meta_title,
    meta_description,
    meta_keywords,
  });

  res.status(201).json(page);
});

// @desc    Update a page
// @route   PUT /api/pages/:id
// @access  Private/Admin
const updatePage = asyncHandler(async (req, res) => {
  const page = await Page.findById(req.params.id);

  if (!page) {
    res.status(404);
    throw new Error("Page not found");
  }

  // اگر اسلاگ تغییر کرده، چک کنیم تکراری نباشد
  if (req.body.slug && req.body.slug !== page.slug) {
    const slugExists = await Page.findOne({ slug: req.body.slug });
    if (slugExists) {
      res.status(400);
      throw new Error("This URL Slug is already in use.");
    }
  }

  const updatedPage = await Page.findByIdAndUpdate(req.params.id, req.body, {
    new: true, // برگرداندن نسخه آپدیت شده
    runValidators: true, // اجرای اعتبارسنجی‌های مدل
  });

  res.json(updatedPage);
});

// @desc    Delete a page
// @route   DELETE /api/pages/:id
// @access  Private/Admin
const deletePage = asyncHandler(async (req, res) => {
  const page = await Page.findById(req.params.id);

  if (page) {
    await page.deleteOne();
    res.json({ message: "Page removed successfully" });
  } else {
    res.status(404);
    throw new Error("Page not found");
  }
});

export { getPages, getPageBySlug, createPage, updatePage, deletePage };
