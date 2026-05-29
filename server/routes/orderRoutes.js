// server/routes/orderRoutes.js
const express = require("express");
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  getMyOrders,
} = require("../controllers/orderController");
const { protect, admin } = require("../middleware/authMiddleware");

const router = express.Router();

// ── Public ──
// POST /api/orders → ثبت درخواست قیمت (کاربر عادی / مهمان)
router.post("/", createOrder);

// ── Private (کاربر لاگین‌شده) ──
router.get("/myorders", protect, getMyOrders);

// ── Private/Admin ──
router.get("/", protect, admin, getOrders);
router.get("/:id", protect, admin, getOrderById);
router.put("/:id", protect, admin, updateOrder);
router.delete("/:id", protect, admin, deleteOrder);

module.exports = router;
