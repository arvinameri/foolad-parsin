// client/src/App.jsx
import React, { useEffect } from "react";
import { Routes, Route, Navigate, useLocation, Link } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import ProtectedRoute from "./components/common/ProtectedRoute";
import "@fontsource/vazirmatn/400.css";
import "@fontsource/vazirmatn/500.css";
import "@fontsource/vazirmatn/700.css";
import "@fontsource/vazirmatn/800.css";
import "@fontsource/vazirmatn/900.css";

// --- Layouts ---
import MainLayout from "./components/layout/MainLayout";
import AdminLayout from "./components/admin/AdminLayout";

// --- Auth Pages ---
import Login from "./pages/auth/Login";

// --- Public Pages ---
import Home from "./pages/public/Home";
import ProductDetail from "./pages/public/ProductDetail";
import QuoteRequest from "./pages/public/QuoteRequest";
import Blog from "./pages/public/Blog";
import BlogPost from "./pages/public/BlogPost";
import FAQ from "./pages/public/FAQ";
import Downloads from "./pages/public/Downloads";
import Contact from "./pages/public/Contact";
import About from "./pages/public/About";
import PricePage from "./pages/public/PricePage";

// --- Admin Pages ---
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminInquiries from "./pages/admin/AdminInquiries";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminPages from "./pages/admin/AdminPages";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminBlog from "./pages/admin/AdminBlog";

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const NotFound = () => (
  <div
    className="flex flex-col items-center justify-center min-h-screen bg-slate-50 text-slate-800"
    dir="rtl"
  >
    <div className="text-center space-y-6">
      <div className="relative">
        <h1 className="text-9xl font-black text-blue-100">404</h1>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-5xl">🔍</span>
        </div>
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-700 mb-2">
          صفحه مورد نظر پیدا نشد
        </p>
        <p className="text-slate-500">
          ممکن است آدرس اشتباه باشد یا صفحه حذف شده باشد
        </p>
      </div>
      <div className="flex gap-3 justify-center">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#1F4788] text-white rounded-xl hover:bg-[#2E5FA0] transition-colors font-medium"
        >
          🏠 صفحه اصلی
        </Link>
      </div>
    </div>
  </div>
);

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ScrollToTop />
        <Toaster position="top-center" richColors closeButton theme="light" />
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />

            {/* ──── مسیرهای جدول قیمت ──── */}
            <Route path="/prices/:slug" element={<PricePage />} />
            <Route path="/category/:slug" element={<PricePage />} />
            <Route path="/products/:slug" element={<PricePage />} />
            <Route path="/scraped/page/:slug" element={<PricePage />} />

            {/* ──── صفحات عمومی ──── */}
            <Route path="/quote-request" element={<QuoteRequest />} />
            <Route path="/downloads" element={<Downloads />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/about" element={<About />} />
            <Route path="/faq" element={<FAQ />} />
          </Route>

          <Route path="/login" element={<Login />} />

          {/* ──── پنل ادمین ──── */}
          <Route
            path="/admin"
            element={<ProtectedRoute allowedRoles={["admin", "manager"]} />}
          >
            <Route element={<AdminLayout />}>
              <Route
                index
                element={<Navigate to="/admin/dashboard" replace />}
              />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="blog" element={<AdminBlog />} />
              <Route path="inquiries" element={<AdminInquiries />} />
              <Route path="pages" element={<AdminPages />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
