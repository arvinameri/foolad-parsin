// client/src/components/admin/AdminSidebar.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ShoppingCart,
  FileText,
  MessageSquare,
  ChevronLeft,
  Menu,
  Home,
  ExternalLink,
} from "lucide-react";

// لیست منوها بر اساس درخواست شما (فقط سفارشات، وبلاگ و استعلام‌ها)
const navItems = [
  { name: "Orders", icon: ShoppingCart, href: "/admin/orders" },
  { name: "Blog Posts", icon: FileText, href: "/admin/blog" },
  { name: "Inquiries", icon: MessageSquare, href: "/admin/inquiries" },
];

export default function AdminSidebar({ collapsed, setCollapsed }) {
  const location = useLocation();

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-slate-900 text-white transition-all duration-300 ease-in-out z-50 flex flex-col border-r border-slate-800 shadow-xl ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* هدر سایدبار (لوگو و دکمه باز/بسته) */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800 shrink-0 bg-slate-900">
        {!collapsed && (
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
              <span className="font-bold text-white text-lg">F</span>
            </div>
            <span className="font-bold text-lg tracking-wide whitespace-nowrap bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              Foolad Admin
            </span>
          </div>
        )}

        {/* اگر سایدبار بسته است، لوگوی کوچک نشان بده */}
        {collapsed && (
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mx-auto">
            <span className="font-bold text-white text-lg">F</span>
          </div>
        )}

        {/* دکمه تاگل */}
        {!collapsed && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
            title="Collapse Sidebar"
          >
            <ChevronLeft size={20} />
          </button>
        )}
      </div>

      {/* دکمه باز کردن وقتی بسته است */}
      {collapsed && (
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full p-4 flex justify-center hover:bg-slate-800 text-slate-400 hover:text-white transition-colors border-b border-slate-800"
          title="Expand Sidebar"
        >
          <Menu size={20} />
        </button>
      )}

      {/* ═══════════════════════════════════════════════════
          ✅ دکمه بازگشت به صفحه اصلی سایت (بالای منوها)
          ═══════════════════════════════════════════════════ */}
      <div className="px-3 pt-4 pb-2">
        <Link
          to="/"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group
            bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300
            border border-emerald-500/20 hover:border-emerald-500/30
            ${collapsed ? "justify-center px-0" : ""}`}
        >
          <div className="text-emerald-400 group-hover:text-emerald-300 transition-colors duration-200">
            <Home size={20} strokeWidth={1.5} />
          </div>

          {!collapsed && (
            <div className="flex items-center justify-between flex-1">
              <span className="font-medium text-sm whitespace-nowrap tracking-wide">
                صفحه اصلی سایت
              </span>
              <ExternalLink size={14} className="text-emerald-500/60" />
            </div>
          )}

          {/* تولتیپ شناور برای حالت بسته */}
          {collapsed && (
            <div className="absolute left-14 bg-emerald-900 text-emerald-100 text-xs font-medium px-3 py-2 rounded-md shadow-xl border border-emerald-700 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-50 whitespace-nowrap translate-x-2 group-hover:translate-x-0">
              صفحه اصلی سایت
              <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-emerald-900 border-l border-b border-emerald-700 rotate-45"></div>
            </div>
          )}
        </Link>
      </div>

      {/* ═══════════════════════════════════════════════════
          جداکننده بین دکمه سایت و منوهای ادمین
          ═══════════════════════════════════════════════════ */}
      <div className="px-4 pb-2">
        <div className="border-t border-slate-800"></div>
        {!collapsed && (
          <p className="text-[10px] text-slate-600 uppercase tracking-widest mt-2 px-1 font-semibold">
            Management
          </p>
        )}
      </div>

      {/* لیست منوها */}
      <div className="flex-1 overflow-y-auto py-1 custom-scrollbar">
        <nav className="px-3 space-y-1.5">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40 translate-x-1"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white hover:translate-x-1"
                } ${collapsed ? "justify-center px-0" : ""}`}
              >
                <div
                  className={`${isActive ? "text-white" : "text-slate-400 group-hover:text-white"} transition-colors duration-200`}
                >
                  <item.icon size={22} strokeWidth={1.5} />
                </div>

                {!collapsed && (
                  <span className="font-medium text-sm whitespace-nowrap tracking-wide">
                    {item.name}
                  </span>
                )}

                {/* نشانگر اکتیو بودن */}
                {isActive && !collapsed && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white/20 rounded-r-full"></div>
                )}

                {/* تولتیپ شناور برای حالت بسته */}
                {collapsed && (
                  <div className="absolute left-14 bg-slate-900 text-white text-xs font-medium px-3 py-2 rounded-md shadow-xl border border-slate-700 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-50 whitespace-nowrap translate-x-2 group-hover:translate-x-0">
                    {item.name}
                    <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-slate-900 border-l border-b border-slate-700 rotate-45"></div>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* فوتر سایدبار */}
      {!collapsed && (
        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
          <div className="bg-slate-800/50 rounded-lg p-3 text-center border border-slate-700/50">
            <p className="text-xs font-medium text-slate-300">Admin Panel</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Version 1.0.0</p>
          </div>
        </div>
      )}
    </aside>
  );
}
