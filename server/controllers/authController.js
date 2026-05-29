import jwt from "jsonwebtoken";
import User from "../models/User.js";

// --- تولید توکن JWT ---
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { full_name, email, password, company_name, phone } = req.body;

    // ۱. اعتبارسنجی اولیه
    if (!full_name || !email || !password) {
      return res
        .status(400)
        .json({ message: "لطفاً تمام فیلدهای اجباری را پر کنید" });
    }

    // ۲. بررسی وجود کاربر
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "این ایمیل قبلاً ثبت شده است" });
    }

    // ۳. ایجاد کاربر
    const user = await User.create({
      full_name,
      email,
      password,
      company_name,
      phone,
    });

    if (user) {
      // پاسخ موفقیت‌آمیز
      res.status(201).json({
        _id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: "اطلاعات کاربر نامعتبر است" });
    }
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ message: "خطای سرور در هنگام ثبت نام" });
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // اعتبارسنجی ورودی
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "لطفا ایمیل و رمز عبور را وارد کنید" });
    }

    // ۱. پیدا کردن کاربر + پسورد هش شده
    const user = await User.findOne({ email }).select("+password");

    // ۲. بررسی صحت رمز عبور
    if (user && (await user.matchPassword(password))) {
      // ✅ بهینه‌سازی حرفه‌ای: آپدیت آخرین بازدید بدون درگیر کردن هوک save
      await User.findByIdAndUpdate(user._id, { lastLogin: Date.now() });

      res.json({
        _id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: "ایمیل یا رمز عبور اشتباه است" });
    }
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "خطای سرور در هنگام ورود" });
  }
};

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    // req.user از میدل‌ویر protect می‌آید
    if (!req.user) {
      return res.status(401).json({ message: "کاربر احراز هویت نشده است" });
    }

    // چون در میدل‌ویر usually کل یوزر را می‌گیریم، اینجا می‌توانیم مستقیم برگردانیم
    // اما برای اطمینان دوباره از دیتابیس می‌خوانیم (Safe Approach)
    const user = await User.findById(req.user.id);

    res.status(200).json({
      id: user._id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      company_name: user.company_name,
      phone: user.phone,
      created_date: user.created_date,
    });
  } catch (error) {
    console.error("Auth Me Error:", error);
    res.status(500).json({ message: "خطای سرور در دریافت اطلاعات کاربر" });
  }
};

export { registerUser, loginUser, getMe };
