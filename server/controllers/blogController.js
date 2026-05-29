const BlogPost = require("../models/BlogPost");
const path = require("path");
const fs = require("fs").promises;

// Get all posts with filters
exports.getAllPosts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      status,
      search,
      sort = "-published_date",
    } = req.query;

    const query = {};

    if (category && category !== "all") {
      query.category = category;
    }

    // ✅ اصلاح شده: اگه status ارسال نشه → همه رو نشون بده
    // اگه status ارسال بشه و "all" نباشه → فیلتر کن
    if (status && status !== "all") {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { title_fa: { $regex: search, $options: "i" } },
        { title_ar: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const posts = await BlogPost.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .select("-__v");

    const total = await BlogPost.countDocuments(query);

    res.json({
      posts,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "خطا در دریافت مقالات", error: error.message });
  }
};

// Get single post by ID
exports.getPostById = async (req, res) => {
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "مقاله یافت نشد" });
    res.json(post);
  } catch (error) {
    res
      .status(500)
      .json({ message: "خطا در دریافت مقاله", error: error.message });
  }
};

// Get post by slug
exports.getPostBySlug = async (req, res) => {
  try {
    const post = await BlogPost.findOne({ slug: req.params.slug });
    if (!post) return res.status(404).json({ message: "مقاله یافت نشد" });
    res.json(post);
  } catch (error) {
    res
      .status(500)
      .json({ message: "خطا در دریافت مقاله", error: error.message });
  }
};

// Create new post
exports.createPost = async (req, res) => {
  try {
    const postData = { ...req.body };

    // ✅ لاگ دیباگ
    console.log("═══════════════════════════════════════");
    console.log("📝 Blog create - received fields:", Object.keys(postData));
    console.log("📝 Blog create - title:", postData.title);
    console.log(
      "📝 Blog create - content length:",
      postData.content?.length || 0,
    );
    console.log("📝 Blog create - status:", postData.status);
    console.log("📝 Blog create - file:", req.file?.filename || "no file");

    // ✅ تصویر
    if (req.file) {
      postData.featured_image = `uploads/${req.file.filename}`;
    }

    // ✅ تبدیل tags
    if (postData.tags && typeof postData.tags === "string") {
      try {
        postData.tags = JSON.parse(postData.tags);
      } catch (e) {
        postData.tags = postData.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);
      }
    }

    // ✅ تبدیل read_time_minutes به عدد
    if (postData.read_time_minutes) {
      postData.read_time_minutes =
        parseInt(postData.read_time_minutes, 10) || 5;
    }

    // ✅ اگه status خالی بود، پیش‌فرض draft بذار
    if (!postData.status || postData.status.trim() === "") {
      postData.status = "draft";
    }

    console.log("📝 Final status:", postData.status);
    console.log("📝 Before save...");

    const post = new BlogPost(postData);
    const savedPost = await post.save();

    console.log("✅ Post SAVED! ID:", savedPost._id);
    console.log("═══════════════════════════════════════");

    res.status(201).json({
      message: "مقاله با موفقیت ایجاد شد",
      post: savedPost,
    });
  } catch (error) {
    console.error("═══════════════════════════════════════");
    console.error("❌ Blog create error:", error.message);
    if (error.name === "ValidationError") {
      const fields = Object.keys(error.errors).join(", ");
      console.error("❌ Validation failed on:", fields);
      return res.status(400).json({
        message: "خطا در اعتبارسنجی",
        error: `فیلدهای اجباری ناقص: ${fields}`,
      });
    }
    console.error("═══════════════════════════════════════");

    res.status(400).json({
      message: "خطا در ایجاد مقاله",
      error: error.message,
    });
  }
};

// Update post
exports.updatePost = async (req, res) => {
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "مقاله یافت نشد" });

    const updateData = { ...req.body };

    if (req.file) {
      if (post.featured_image) {
        const oldPath = path.join(__dirname, "..", post.featured_image);
        await fs.unlink(oldPath).catch(() => {});
      }
      updateData.featured_image = `uploads/${req.file.filename}`;
    }

    if (updateData.tags && typeof updateData.tags === "string") {
      try {
        updateData.tags = JSON.parse(updateData.tags);
      } catch (e) {
        updateData.tags = updateData.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);
      }
    }

    // ✅ تبدیل read_time_minutes
    if (updateData.read_time_minutes) {
      updateData.read_time_minutes =
        parseInt(updateData.read_time_minutes, 10) || 5;
    }

    Object.assign(post, updateData);
    await post.save();

    res.json({ message: "مقاله با موفقیت ویرایش شد", post });
  } catch (error) {
    res
      .status(400)
      .json({ message: "خطا در ویرایش مقاله", error: error.message });
  }
};

// Delete post
exports.deletePost = async (req, res) => {
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "مقاله یافت نشد" });

    if (post.featured_image) {
      const imagePath = path.join(__dirname, "..", post.featured_image);
      await fs.unlink(imagePath).catch(() => {});
    }

    await post.deleteOne();
    res.json({ message: "مقاله با موفقیت حذف شد" });
  } catch (error) {
    res.status(500).json({ message: "خطا در حذف مقاله", error: error.message });
  }
};

// Increment view count
exports.incrementViews = async (req, res) => {
  try {
    const post = await BlogPost.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true },
    );
    if (!post) return res.status(404).json({ message: "مقاله یافت نشد" });
    res.json({ views: post.views });
  } catch (error) {
    res
      .status(500)
      .json({ message: "خطا در ثبت بازدید", error: error.message });
  }
};

// Get related posts
exports.getRelatedPosts = async (req, res) => {
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "مقاله یافت نشد" });

    const limit = parseInt(req.query.limit) || 3;
    const related = await BlogPost.find({
      _id: { $ne: post._id },
      category: post.category,
      status: "published",
    })
      .sort("-published_date")
      .limit(limit)
      .select(
        "title title_fa title_ar slug featured_image excerpt excerpt_fa excerpt_ar published_date read_time_minutes",
      );

    res.json(related);
  } catch (error) {
    res
      .status(500)
      .json({ message: "خطا در دریافت مقالات مرتبط", error: error.message });
  }
};
