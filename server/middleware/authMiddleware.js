// مسیر فایل: server/middleware/authMiddleware.js
const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");

// ✅ چون User.js با export default (ESM) نوشته شده،
// باید .default را بگیریم
const User = require("../models/User");

const protect = asyncHandler(async (req, res, next) => {
  let token;

  // بررسی هدر Authorization
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // دریافت توکن
      token = req.headers.authorization.split(" ")[1];

      // رمزگشایی و اعتبارسنجی توکن
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // دریافت اطلاعات کاربر (بدون پسورد)
      req.user = await User.findById(decoded.id).select("-password");

      // اگر کاربر در دیتابیس نباشد
      if (!req.user) {
        res.status(401);
        throw new Error("User not found / Invalid Token");
      }

      next();
    } catch (error) {
      console.error("Auth Error:", error.message);
      res.status(401);

      if (error.name === "TokenExpiredError") {
        throw new Error("Session expired, please login again");
      } else {
        throw new Error("Not authorized, token failed");
      }
    }
  }

  if (!token) {
    res.status(401);
    throw new Error("Not authorized, no token provided");
  }
});

// میدل‌ویر بررسی نقش ادمین و مدیر
const admin = (req, res, next) => {
  if (req.user && (req.user.role === "admin" || req.user.role === "manager")) {
    next();
  } else {
    res.status(403);
    throw new Error("Access denied: Admin/Manager privileges required");
  }
};

module.exports = { protect, admin };
