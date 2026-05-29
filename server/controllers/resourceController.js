import asyncHandler from "express-async-handler";
import Resource from "../models/Resource.js";
import fs from "fs"; // برای حذف فایل از سیستم

// @desc    Get all resources
// @route   GET /api/resources
// @access  Public
const getResources = asyncHandler(async (req, res) => {
  const { type, search } = req.query;
  const query = {};

  if (type && type !== "all") {
    query.category = type;
  }

  if (search) {
    query.title = { $regex: search, $options: "i" };
  }

  const resources = await Resource.find(query).sort("-created_date");
  res.json(resources);
});

// @desc    Upload a new resource
// @route   POST /api/resources
// @access  Private/Admin
const createResource = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("No file uploaded");
  }

  const { title, category, language } = req.body;

  // محاسبه حجم فایل
  const sizeInMB = (req.file.size / (1024 * 1024)).toFixed(1);
  const fileType = req.file.originalname.split(".").pop().toUpperCase();

  const resource = await Resource.create({
    title,
    category,
    language,
    file_path: `uploads/${req.file.filename}`,
    file_size: `${sizeInMB} MB`,
    file_type: fileType,
  });

  res.status(201).json(resource);
});

// @desc    Delete a resource
// @route   DELETE /api/resources/:id
// @access  Private/Admin
const deleteResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id);

  if (resource) {
    // تلاش برای حذف فایل فیزیکی
    try {
      // مسیر نسبی فایل را درست کنید بر اساس ساختار پوشه‌بندی خودتان
      const filePath = resource.file_path;
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (err) {
      console.error("Error deleting file:", err);
    }

    await resource.deleteOne();
    res.json({ message: "Resource removed" });
  } else {
    res.status(404);
    throw new Error("Resource not found");
  }
});

export { getResources, createResource, deleteResource };
