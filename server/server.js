// مسیر فایل: server/server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

// ==========================================
// وارد کردن Route‌ها
// ==========================================
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const translationRoutes = require("./routes/translationRoutes");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");
const contactRoutes = require("./routes/contactRoutes");
const blogRoutes = require("./routes/blogRoutes");

const app = express();

// ==========================================
// MIDDLEWARES
// ==========================================
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:3000",
      "http://127.0.0.1:5173",
    ],
    credentials: true,
  }),
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ✅ اصلاح شد: سرو فایل‌های استاتیک از پوشه uploads (مستقیم)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// لاگ ساده درخواست‌ها (برای دیباگ)
app.use((req, res, next) => {
  const now = new Date().toLocaleTimeString("fa-IR");
  console.log(`[${now}] ${req.method} ${req.originalUrl}`);
  next();
});

// ==========================================
// API ROUTES
// ==========================================
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/translations", translationRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/blog", blogRoutes);

// Route تست سلامت سرور
app.get("/", (req, res) => {
  res.json({
    message: "✅ API Server is running",
    database: "foolad_db",
    timestamp: new Date().toISOString(),
  });
});

// Route سریع برای تست اتصال DB
app.get("/api/health", async (req, res) => {
  try {
    const count = await mongoose.connection.db
      .collection("products")
      .countDocuments();
    res.json({
      status: "ok",
      database: mongoose.connection.name,
      productsCount: count,
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// مدیریت 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `مسیر ${req.originalUrl} یافت نشد`,
  });
});

// مدیریت خطاهای عمومی
app.use((err, req, res, next) => {
  console.error("❌ Server Error:", err.message);
  res.status(500).json({
    success: false,
    message: "خطای داخلی سرور",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// ==========================================
// DATABASE CONNECTION & SERVER START
// ==========================================
const PORT = process.env.PORT || 5000;

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/foolad_db";

mongoose
  .connect(MONGO_URI)
  .then(async () => {
    console.log("✅ MongoDB Connected Successfully");
    console.log(`   📍 ${MONGO_URI}`);
    console.log(`   📦 Database: ${mongoose.connection.name}`);

    try {
      const count = await mongoose.connection.db
        .collection("products")
        .countDocuments();
      console.log(`   📊 Products in DB: ${count.toLocaleString()}`);
    } catch (e) {
      // چشم‌پوشی
    }

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`   📋 Products API: http://localhost:${PORT}/api/products`);
      console.log(`   🔐 Auth API: http://localhost:${PORT}/api/auth`);
      console.log(`   📦 Orders API: http://localhost:${PORT}/api/orders`);
      console.log(`   📧 Contact API: http://localhost:${PORT}/api/contact`);
      console.log(`   📰 Blog API: http://localhost:${PORT}/api/blog`);
    });
  })
  .catch((error) => {
    console.error("❌ MongoDB Connection Error:");
    console.error(error.message);
    process.exit(1);
  });
