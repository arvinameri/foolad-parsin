import React, { useContext } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import AuthContext from "../../context/AuthContext";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Settings,
  FileText,
  MessageSquare,
  LogOut,
  Home,
} from "lucide-react";

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/admin/dashboard" },
    { icon: Package, label: "Products", path: "/admin/products" },
    { icon: ShoppingCart, label: "Orders", path: "/admin/orders" },
    { icon: Users, label: "Users", path: "/admin/users" },
    { icon: FileText, label: "Blog", path: "/admin/blog" },
    { icon: MessageSquare, label: "Inquiries", path: "/admin/inquiries" },
    { icon: Settings, label: "Settings", path: "/admin/settings" },
  ];

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1F4788] text-white fixed h-full hidden md:flex flex-col">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-xl font-bold">Admin Panel</h2>
          <p className="text-xs text-white/50">Foolad Parsin</p>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                location.pathname.startsWith(item.path)
                  ? "bg-white/10 text-white"
                  : "text-white/70 hover:bg-white/5 hover:text-white"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          ))}

          {/* جداکننده */}
          <div className="my-4 border-t border-white/10"></div>

          {/* ✅ دکمه بازگشت به صفحه اصلی سایت */}
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-emerald-300 hover:bg-emerald-500/20 hover:text-emerald-100 transition-colors"
          >
            <Home className="w-5 h-5" />
            <span>صفحه اصلی سایت</span>
          </Link>
        </nav>

        <div className="p-4 border-t border-white/10">
          {/* نمایش نام کاربر */}
          {user && (
            <div className="px-4 py-2 mb-2 text-xs text-white/50">
              👤 {user.name || user.email}
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-white/70 hover:bg-red-500/20 hover:text-red-100 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:ml-64">
        {/* Top Header (Mobile Only / User Info) */}
        <header className="bg-white shadow-sm h-16 flex items-center justify-between px-8">
          {/* ✅ لینک بازگشت در هدر بالا هم (برای دسترسی سریع) */}
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">بازگشت به سایت</span>
          </Link>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center">
              <Users className="w-4 h-4 text-slate-500" />
            </div>
            <span className="text-sm font-medium text-slate-700">
              {user?.name || "Admin User"}
            </span>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
