const express = require("express");
const router = express.Router();
const blogController = require("../controllers/blogController");
const { protect, admin } = require("../middleware/authMiddleware"); // ✅ اصلاح شد
const upload = require("../middleware/uploadMiddleware");

// Public routes
router.get("/", blogController.getAllPosts);
router.get("/slug/:slug", blogController.getPostBySlug);
router.get("/:id", blogController.getPostById);
router.post("/:id/view", blogController.incrementViews);
router.get("/:id/related", blogController.getRelatedPosts);

// Admin routes
router.post(
  "/",
  protect, // ✅ بجای authenticateToken
  admin, // ✅ بجای isAdmin
  upload.single("image"),
  blogController.createPost,
);

router.put(
  "/:id",
  protect, // ✅
  admin, // ✅
  upload.single("image"),
  blogController.updatePost,
);

router.delete("/:id", protect, admin, blogController.deletePost); // ✅

module.exports = router;
