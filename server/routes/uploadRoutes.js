import express from "express";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// مسیر آپلود: POST /api/upload
router.post("/", upload.single("image"), (req, res) => {
  if (req.file) {
    // تبدیل بک‌اسلش ویندوز به اسلش معمولی برای URL
    const imagePath = `/${req.file.path.replace(/\\/g, "/")}`;
    res.send(imagePath);
  } else {
    res.status(400).send("No image uploaded");
  }
});

export default router;
