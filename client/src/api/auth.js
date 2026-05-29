import client from "./axios";

/**
 * مدیریت یکپارچه درخواست‌های احراز هویت
 * هماهنگ شده با روت‌های backend/routes/authRoutes.js
 */

// تابع کمکی برای استاندارد کردن خروجی
const normalizeAuthResponse = (data) => {
  if (data && data.token) {
    // اگر توکن و اطلاعات کاربر در سطح اول آبجکت هستند
    const { token, ...user } = data;
    return { token, user };
  } else if (data && data.user && data.token) {
    // اگر ساختار { user: {...}, token: "..." } باشد
    return { token: data.token, user: data.user };
  }
  // حالت پیش‌فرض
  return { token: null, user: null };
};

/**
 * ورود کاربر
 * @param {string} email
 * @param {string} password
 */
export const login = async (email, password) => {
  try {
    // اصلاح شده: مسیر صحیح در بک‌‌اند /auth/login است (نه /users/login)
    const response = await client.post("/auth/login", {
      email,
      password,
    });

    console.log("✅ API Login Response:", response.data);
    return normalizeAuthResponse(response.data);
  } catch (error) {
    console.error("❌ Login API Error:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * ثبت نام کاربر (هرچند فرم ثبت نام نداریم، اما API در بک اند موجود است)
 * @param {Object} userData شامل { full_name, email, password }
 */
export const register = async (userData) => {
  try {
    // اصلاح شده: مسیر صحیح در بک‌‌اند /auth/register است
    const response = await client.post("/auth/register", userData);

    console.log("✅ API Register Response:", response.data);
    return normalizeAuthResponse(response.data);
  } catch (error) {
    console.error(
      "❌ Register API Error:",
      error.response?.data || error.message,
    );
    throw error;
  }
};

/**
 * دریافت اطلاعات کاربر (احراز هویت شده)
 * توکن به صورت خودکار توسط api/axios.js در هدر قرار می‌گیرد
 */
export const getMe = async () => {
  try {
    // اصلاح شده: مسیر صحیح در بک‌‌اند /auth/me است (نه /users/profile)
    const response = await client.get("/auth/me");

    // در اینجا فقط دیتای کاربر برمی‌گردد
    return response.data;
  } catch (error) {
    console.error("❌ GetMe API Error:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * خروج از حساب
 * (عملیات اصلی پاکسازی در AuthContext انجام می‌شود)
 */
export const logout = async () => {
  try {
    // نیازی به کال سمت سرور نیست مگر اینکه بخواهید توکن را بلاک‌لیست کنید
    console.log("✅ Logout API logic executed");
  } catch (error) {
    console.error("❌ Logout API Error:", error.message);
  }
};

// اکسپورت دیفالت برای ایمپورت‌های کلی
export default {
  login,
  register,
  getMe,
  logout,
};
