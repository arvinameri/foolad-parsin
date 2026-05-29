import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

export default function AdminLayout({ title }) {
  // استیت برای باز/بسته بودن سایدبار
  // به صورت پیش‌فرض در دسکتاپ باز و در موبایل بسته باشد (بهتر است ریسپانسیو باشد)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // بستن خودکار سایدبار در موبایل هنگام لود اولیه
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setSidebarCollapsed(true);
      } else {
        setSidebarCollapsed(false);
      }
    };

    // اجرا در بارگذاری اولیه
    handleResize();

    // گوش دادن به تغییر سایز پنجره
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      {/* 1. سایدبار (ثابت سمت چپ) */}
      <AdminSidebar
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />

      {/* 2. بدنه اصلی (سمت راست سایدبار) */}
      {/* مارجین سمت چپ بر اساس وضعیت سایدبار تغییر می‌کند */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ease-in-out ${
          sidebarCollapsed ? "ml-20" : "ml-64"
        }`}
      >
        {/* هدر بالا */}
        <AdminHeader title={title} />

        {/* محتوای متغیر صفحات (Outlet) */}
        {/* پدینگ و اسکرول برای بدنه */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto overflow-x-hidden bg-slate-50 relative">
          {/* یک لایه پس‌زمینه تزئینی (اختیاری برای زیبایی) */}
          <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-blue-50/50 to-transparent pointer-events-none z-0"></div>

          {/* محتوای اصلی */}
          <div className="max-w-7xl mx-auto relative z-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
