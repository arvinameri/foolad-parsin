// client/src/components/admin/AdminHeader.jsx
import React, { useContext } from "react";
import { Link } from "react-router-dom";
import AuthContext from "../../context/AuthContext";
import { LogOut, User, Bell, Search, Home, ExternalLink } from "lucide-react";

export default function AdminHeader({ title }) {
  const { user, logout } = useContext(AuthContext);

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 md:px-8 flex items-center justify-between sticky top-0 z-40 shadow-sm transition-all duration-300">
      {/* سمت راست: عنوان صفحه + لینک سریع سایت */}
      <div className="flex items-center gap-4">
        <h1 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">
          {title || "Dashboard"}
        </h1>

        {/* ✅ لینک سریع بازگشت به سایت (کنار عنوان صفحه) */}
        <Link
          to="/"
          className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-slate-400 
                     hover:text-emerald-600 bg-slate-50 hover:bg-emerald-50 
                     px-3 py-1.5 rounded-full border border-slate-200 hover:border-emerald-200 
                     transition-all duration-200 group"
          title="بازگشت به صفحه اصلی سایت"
        >
          <Home
            size={14}
            className="text-slate-400 group-hover:text-emerald-500 transition-colors"
          />
          <span>مشاهده سایت</span>
          <ExternalLink
            size={12}
            className="text-slate-300 group-hover:text-emerald-400 transition-colors"
          />
        </Link>
      </div>

      {/* سمت چپ: ابزارها و پروفایل */}
      <div className="flex items-center gap-4 md:gap-6">
        {/* جستجوی سریع */}
        <div className="hidden md:flex items-center bg-slate-100 rounded-lg px-3 py-1.5 border border-slate-200 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            placeholder="Quick search..."
            className="bg-transparent border-none outline-none text-sm ml-2 w-32 focus:w-48 transition-all text-slate-700 placeholder:text-slate-400"
          />
        </div>

        {/* دکمه نوتیفیکیشن */}
        <button className="relative p-2 text-slate-500 hover:text-blue-600 hover:bg-slate-50 rounded-full transition-all duration-200">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
        </button>

        <div className="h-8 w-px bg-slate-200 hidden md:block"></div>

        {/* ✅ لینک سریع سایت (موبایل — فقط آیکون) */}
        <Link
          to="/"
          className="sm:hidden p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-full transition-all duration-200"
          title="صفحه اصلی سایت"
        >
          <Home size={20} />
        </Link>

        {/* پروفایل کاربر */}
        <div className="flex items-center gap-3 pl-1">
          <div className="text-right hidden md:block">
            <p className="text-sm font-bold text-slate-800 leading-none">
              {user?.full_name || "Administrator"}
            </p>
            <p className="text-xs text-slate-500 mt-1 uppercase tracking-wide font-medium">
              {user?.role === "admin" ? "Super Admin" : "Editor"}
            </p>
          </div>

          <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-50 rounded-full flex items-center justify-center text-blue-700 border border-blue-200 shadow-sm ring-2 ring-transparent hover:ring-blue-100 transition-all cursor-pointer">
            {user?.full_name ? (
              <span className="font-bold text-lg">
                {user.full_name.charAt(0).toUpperCase()}
              </span>
            ) : (
              <User size={20} />
            )}
          </div>

          {/* دکمه خروج */}
          <button
            onClick={logout}
            className="ml-2 p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 border border-transparent hover:border-red-100"
            title="Sign Out"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
