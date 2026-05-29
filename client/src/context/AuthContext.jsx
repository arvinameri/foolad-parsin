import React, { createContext, useState, useEffect, useCallback } from "react";
import { login as loginApi, getMe, logout as logoutApi } from "../api/auth";

const AuthContext = createContext();

/**
 * AuthProvider - Manages authentication state with persistence
 *
 * Key features:
 * 1. Lazy initialization - reads user from localStorage on app boot (no race condition)
 * 2. Automatic token verification - validates token with backend in background
 * 3. Synchronized state - keeps localStorage and React state in sync
 * 4. Robust error handling - doesn't break on network errors
 * 5. Handles FLAT response structure from server
 */
export const AuthProvider = ({ children }) => {
  /**
   * State initialization from localStorage
   * Using lazy initialization to prevent race conditions on app startup
   * This ensures user data is available immediately, even on page refresh
   */
  const [user, setUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem("user");
      if (!storedUser) {
        return null;
      }
      const parsed = JSON.parse(storedUser);

      // اصلاحیه: بررسی وجود توکن داخل آبجکت یوزر
      if (!parsed.token) {
        return null;
      }

      console.log("✅ User loaded from localStorage on boot:", parsed);
      return parsed;
    } catch (err) {
      console.error("❌ Error parsing stored user:", err);
      localStorage.removeItem("user");
      return null;
    }
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  /**
   * Token verification effect
   * Runs once on app mount to verify the stored token is still valid
   */
  useEffect(() => {
    const verifyToken = async () => {
      // اصلاحیه: خواندن توکن از داخل آبجکت یوزر (چون دیگر authToken جدا نداریم)
      const hasUser = user && user.token;

      console.log("🔍 Token verification starting...", {
        hasUser: Boolean(hasUser),
      });

      if (hasUser) {
        try {
          // Verify token with backend
          const userData = await getMe();

          console.log(
            "✅ Token verified successfully. Updated user:",
            userData,
          );

          // اصلاحیه مهم: حفظ توکن قبلی هنگام آپدیت اطلاعات کاربر
          // چون معمولاً روت /me توکن جدید برنمی‌گرداند
          const updatedUser = { ...userData, token: user.token };

          // Update state only if data changed
          setUser(updatedUser);

          // Keep localStorage in sync
          localStorage.setItem("user", JSON.stringify(updatedUser));
        } catch (err) {
          console.error(
            "❌ Token verification failed:",
            err.response?.status,
            err.message,
          );

          // Token is invalid - logout user
          localStorage.removeItem("user");
          // حذف authToken قدیمی اگر وجود داشت
          localStorage.removeItem("authToken");
          setUser(null);
          setError("جلسه شما منقضی شده است. لطفاً دوباره وارد شوید.");
        }
      } else {
        console.log("ℹ️ No token found in localStorage");
      }

      // Mark initialization as complete
      setIsInitializing(false);
    };

    verifyToken();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Login handler
   *
   * Flow:
   * 1. Send credentials to backend
   * 2. Backend returns structure with token
   * 3. We merge token into user object
   * 4. Store ONE object in localStorage
   * 5. Update React state
   */
  const login = useCallback(async (email, password) => {
    try {
      setLoading(true);
      setError(null);

      console.log("🔐 Login attempt for:", email);

      // Call backend login
      const { user: userData, token } = await loginApi(email, password);

      console.log("📦 Login response received:", {
        token: Boolean(token),
        user: userData,
      });

      if (!userData || !token) {
        throw new Error("Login API returned invalid data structure");
      }

      // Validate user object has required fields
      if (!userData._id && !userData.email) {
        throw new Error("User object missing required fields");
      }

      // اصلاحیه حیاتی: ساخت آبجکت نهایی شامل توکن
      // این باعث می‌شود axios.js بتواند توکن را پیدا کند
      const finalUser = { ...userData, token };

      // Store in localStorage immediately (synchronous)
      // فقط یک آیتم ذخیره می‌کنیم که همه چیز را دارد
      localStorage.setItem("user", JSON.stringify(finalUser));

      console.log("✅ Credentials saved to localStorage");

      // Update React state (this triggers ProtectedRoute redirect)
      setUser(finalUser);

      console.log("✅ User state updated. Ready to redirect.");

      return finalUser;
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "خطا در ورود. لطفاً دوباره تلاش کنید.";

      console.error("❌ Login failed:", errorMessage);

      setError(errorMessage);
      setUser(null);
      localStorage.removeItem("user");
      localStorage.removeItem("authToken");

      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Logout handler
   */
  const logout = useCallback(async () => {
    try {
      setLoading(true);

      console.log("🔓 Logout initiated");

      // Attempt server-side logout
      try {
        await logoutApi();
        console.log("✅ Server logout successful");
      } catch (err) {
        console.error("⚠️ Server logout failed (non-blocking):", err.message);
      }

      // Clear all client-side auth data
      localStorage.removeItem("user");
      localStorage.removeItem("authToken"); // جهت اطمینان
      setUser(null);
      setError(null);

      console.log("✅ Local auth data cleared");
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Computed authentication status
  const isAuthenticated = Boolean(user && user.token);

  const value = {
    user,
    loading,
    error,
    isInitializing,
    login,
    logout,
    clearError,
    isAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
