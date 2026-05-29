// مسیر فایل: server/controllers/userController.js
import asyncHandler from "express-async-handler";
import User from "../models/User.js";
import jwt from "jsonwebtoken"; // برای ساخت توکن

// --- Helper Function ---
// تابع تولید توکن JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d", // اعتبار ۳۰ روزه
  });
};

// ==========================================
// 1. AUTH CONTROLLERS (بخش احراز هویت)
// ==========================================

// @desc    Auth user & get token (Login)
// @route   POST /api/users/login
// @access  Public
const authUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // ✅ اصلاح شده: اضافه کردن .select('+password') برای دریافت فیلد password
  const user = await User.findOne({ email }).select("+password");

  // بررسی وجود کاربر و صحت پسورد (متد matchPassword در مدل User باید باشد)
  if (user && (await user.matchPassword(password))) {
    // ✅ بروزرسانی lastLogin
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    res.json({
      _id: user._id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id), // ارسال توکن به فرانت‌‌اند
    });
  } else {
    res.status(401);
    throw new Error("ایمیل یا رمز عبور اشتباه است");
  }
});

// @desc    Register a new user (Public Sign Up)
// @route   POST /api/users
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { full_name, email, password } = req.body;

  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400);
    throw new Error("این ایمیل قبلاً ثبت شده است");
  }

  const user = await User.create({
    full_name,
    email,
    password,
    role: "user", // ثبت‌نام عمومی همیشه یوزر عادی می‌سازد
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id), // کاربر بلافاصله لاگین می‌شود
    });
  } else {
    res.status(400);
    throw new Error("اطلاعات کاربر نامعتبر است");
  }
});

// @desc    Get user profile (For AuthContext)
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  // req.user توسط میدل‌ور protect پر شده است
  const user = await User.findById(req.user._id);

  if (user) {
    res.json({
      user: {
        _id: user._id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
      // اینجا معمولاً توکن جدید نمی‌فرستیم، مگر اینکه بخواهید رفرش کنید
    });
  } else {
    res.status(404);
    throw new Error("کاربر یافت نشد");
  }
});

// ==========================================
// 2. ADMIN CONTROLLERS (بخش مدیریت ادمین)
// ==========================================

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select("-password").sort({ createdAt: -1 });
  res.json(users);
});

// @desc    Create user by Admin
// @route   POST /api/users (Admin Route - if separated)
// @access  Private/Admin
const createUser = asyncHandler(async (req, res) => {
  const { full_name, email, password, role } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error("این ایمیل قبلاً ثبت شده است");
  }

  const user = await User.create({
    full_name,
    email,
    password,
    role: role || "user",
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      // ادمین نیاز به توکن کاربر جدید ندارد
    });
  } else {
    res.status(400);
    throw new Error("اطلاعات نامعتبر است");
  }
});

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error("کاربر یافت نشد");
  }

  if (req.body.email && req.body.email !== user.email) {
    const emailExists = await User.findOne({ email: req.body.email });
    if (emailExists) {
      res.status(400);
      throw new Error("این ایمیل تکراری است");
    }
  }

  user.full_name = req.body.full_name || user.full_name;
  user.email = req.body.email || user.email;
  user.role = req.body.role || user.role;

  if (req.body.password) {
    user.password = req.body.password;
  }

  const updatedUser = await user.save();

  res.json({
    _id: updatedUser._id,
    full_name: updatedUser.full_name,
    email: updatedUser.email,
    role: updatedUser.role,
  });
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    if (user._id.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error("شما نمی‌توانید حساب خودتان را حذف کنید");
    }
    await user.deleteOne();
    res.json({ message: "کاربر حذف شد" });
  } else {
    res.status(404);
    throw new Error("کاربر یافت نشد");
  }
});

export {
  authUser,
  registerUser,
  getUserProfile,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
};
