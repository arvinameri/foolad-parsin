import React, { useContext } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import AuthContext from "../../context/AuthContext";
import { Loader2 } from "lucide-react";

/**
 * ProtectedRoute Component
 * محافظت از مسیرها بر اساس احراز هویت و نقش کاربر
 */
function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, isInitializing, user } = useContext(AuthContext);
  const location = useLocation();

  // 1. نمایش لودینگ هنگام بررسی توکن (جلوگیری از پرش صفحه)
  if (isInitializing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="w-10 h-10 text-[#1F4788] animate-spin mb-4" />
        <p className="text-slate-500 text-sm font-medium animate-pulse">
          Authenticating...
        </p>
      </div>
    );
  }

  // 2. اگر کاربر اصلا لاگین نیست -> هدایت به لاگین
  // state={{ from: location }} باعث می‌شود بعد از لاگین برگردد به همین صفحه‌ای که می‌خواست برود
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. بررسی سطح دسترسی (Role Based)
  // اگر نقش‌های مجاز تعریف شده باشند ولی نقش کاربر جزو آن‌ها نباشد
  if (allowedRoles && allowedRoles.length > 0) {
    if (!allowedRoles.includes(user.role)) {
      console.warn(
        `⛔ Access Denied. User role '${user.role}' is not in allowed roles:`,
        allowedRoles,
      );
      // کاربر لاگین است اما ادمین نیست -> هدایت به صفحه اصلی یا صفحه ۴۰۳
      return <Navigate to="/" replace />;
    }
  }

  // 4. دسترسی مجاز است -> نمایش محتوا
  return <Outlet />;
}

export default ProtectedRoute;
