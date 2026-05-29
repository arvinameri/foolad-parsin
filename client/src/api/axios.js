// مسیر فایل: client/src/api/axios.js
import axios from "axios";

// استفاده از آدرس نسبی (Relative Path) برای فعال‌سازی پروکسی Vite در لوکال
// و عملکرد صحیح در پروداکشن بدون نیاز به تغییر کد
const BASE_URL = import.meta.env.VITE_API_URL || "/api";

const instance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // برای امنیت بیشتر و ارسال کوکی‌ها (در صورت نیاز آینده)
});

// ======================================================
// ۱. اینترسپتور درخواست (Request Interceptor)
// ======================================================
instance.interceptors.request.use(
  (config) => {
    // تلاش برای خواندن اطلاعات کاربر از حافظه مرورگر
    const user = localStorage.getItem("user");

    if (user) {
      try {
        const parsedUser = JSON.parse(user);
        // اگر توکن وجود داشت، آن را به هدر اضافه کن
        if (parsedUser.token) {
          config.headers.Authorization = `Bearer ${parsedUser.token}`;
        }
      } catch (e) {
        console.error("Error parsing user from localStorage", e);
        // اگر لوکال استوریج خراب بود، پاکش کن تا باگ ندهد
        localStorage.removeItem("user");
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// ======================================================
// ۲. اینترسپتور پاسخ (Response Interceptor)
// ======================================================
instance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // اگر خطای 401 (Unauthorized) گرفتیم، یعنی توکن نامعتبر است
    if (error.response && error.response.status === 401) {
      // فقط اگر در صفحه لاگین نیستیم، ریدایرکت یا لاگ‌اوت انجام شود
      // تا از لوپ بی‌نهایت جلوگیری شود
      if (!window.location.pathname.includes("/login")) {
        localStorage.removeItem("user");
        // window.location.href = "/login"; // (اختیاری: ریدایرکت اجباری)
      }
    }
    return Promise.reject(error);
  },
);

export default instance;
