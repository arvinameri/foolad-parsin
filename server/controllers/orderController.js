// server/controllers/orderController.js
const QuoteRequest = require("../models/QuoteRequest");
const Product = require("../models/Product");
const mongoose = require("mongoose");
// ─────────────────────────────────────────────
// Create Quote Request
// POST /api/orders
// ─────────────────────────────────────────────
const createOrder = async (req, res) => {
  try {
    const { fullName, phone, email, company, city, items, generalNote } =
      req.body;

    if (!fullName || !phone) {
      return res.status(400).json({
        success: false,
        message: "نام و تلفن الزامی است",
      });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "حداقل یک محصول باید انتخاب شود",
      });
    }

    const processedItems = [];

    for (const item of items) {
      // ── سازگاری: فرانت‌اند ممکنه productId یا product بفرسته ──
      const productId = item.productId || item.product;

      if (!productId) {
        console.log("⚠️ آیتم بدون شناسه محصول:", item);
        continue;
      }

      // بررسی معتبر بودن ObjectId
      if (!mongoose.Types.ObjectId.isValid(productId)) {
        console.log("⚠️ شناسه نامعتبر:", productId);
        continue;
      }

      const product = await Product.findById(productId);
      if (!product) {
        console.log("⚠️ محصول یافت نشد:", productId);
        continue;
      }

      processedItems.push({
        product: product._id,
        quantity: item.quantity || 1,
        userNote: item.userNote || "",
        productSnapshot: {
          name: product.name || "",
          factory: product.factory || "",
          size: product.size || "",
          thickness: product.thickness || "",
          grade: product.grade || "",
          standard: product.standard || "",
          weight: product.weight || 0,
          unit: product.unit || "کیلوگرم",
          price:
            product.priceOverride != null
              ? product.priceOverride
              : product.price || 0,
          categoryTitle: product.categoryTitle || "",
          categorySlug: product.categorySlug || "",
          level2: product.category?.level2 || "",
        },
      });
    }

    if (processedItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: "هیچ‌کدام از محصولات انتخابی معتبر نیستند",
      });
    }

    const order = new QuoteRequest({
      fullName,
      phone,
      email: email || "",
      company: company || "",
      city: city || "",
      items: processedItems,
      generalNote: generalNote || "",
      status: "pending",
      user: req.user?._id || undefined,
    });

    const createdOrder = await order.save();

    // ── ارسال ایمیل (اختیاری - اگر sendEmail موجود باشه) ──
    try {
      const sendEmail = require("../utils/sendEmail");
      if (email && sendEmail) {
        const productList = processedItems
          .map(
            (i) =>
              `<li>${i.productSnapshot.name} - ${i.productSnapshot.factory} (${i.quantity})</li>`,
          )
          .join("");

        const html = `
        <div style="direction:rtl;font-family:tahoma">
          <h2>درخواست شما ثبت شد</h2>
          <p>${fullName} عزیز</p>
          <p>درخواست قیمت شما دریافت شد.</p>
          <p><strong>شماره پیگیری:</strong> ${createdOrder.quoteNumber}</p>
          <ul>${productList}</ul>
        </div>`;

        await sendEmail({
          email,
          subject: "ثبت درخواست قیمت",
          message: "درخواست شما ثبت شد",
          html,
        });
      }
    } catch (emailErr) {
      console.log("⚠️ Email error (non-critical):", emailErr.message);
    }

    res.status(201).json({
      success: true,
      data: createdOrder,
    });
  } catch (error) {
    console.error("❌ createOrder error:", error.message);
    res.status(500).json({
      success: false,
      message: "خطا در ثبت درخواست",
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────
// Get All Orders (Admin)
// ─────────────────────────────────────────────
const getOrders = async (req, res) => {
  try {
    const filter = {};

    if (req.query.status && req.query.status !== "all") {
      filter.status = req.query.status;
    }

    if (req.query.search) {
      const regex = { $regex: req.query.search, $options: "i" };
      filter.$or = [
        { fullName: regex },
        { phone: regex },
        { email: regex },
        { company: regex },
        { "items.productSnapshot.name": regex },
      ];
    }

    const orders = await QuoteRequest.find(filter)
      .sort({ createdAt: -1 })
      .populate("items.product", "name factory size");

    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────
// Get Order By ID
// ─────────────────────────────────────────────
const getOrderById = async (req, res) => {
  try {
    const order = await QuoteRequest.findById(req.params.id).populate(
      "items.product",
      "name factory size",
    );

    if (!order) {
      return res.status(404).json({ success: false, message: "یافت نشد" });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────
// Update Order
// ─────────────────────────────────────────────
const updateOrder = async (req, res) => {
  try {
    const order = await QuoteRequest.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: "یافت نشد" });
    }

    const { status, adminNote, quotedAmount } = req.body;

    if (status) order.status = status;
    if (adminNote !== undefined) order.adminNote = adminNote;
    if (quotedAmount !== undefined) {
      order.quotedAmount = quotedAmount;
      order.quotedAt = new Date();
    }

    const updatedOrder = await order.save();
    res.json({ success: true, data: updatedOrder });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────
// Delete Order
// ─────────────────────────────────────────────
const deleteOrder = async (req, res) => {
  try {
    const order = await QuoteRequest.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: "یافت نشد" });
    }

    await order.deleteOne();
    res.json({ success: true, message: "حذف شد" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────
// My Orders
// ─────────────────────────────────────────────
const getMyOrders = async (req, res) => {
  try {
    const orders = await QuoteRequest.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  getMyOrders,
};
