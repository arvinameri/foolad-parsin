import React from "react";
import { Outlet } from "react-router-dom";
import { LanguageProvider } from "../../context/LanguageContext";
import Header from "./Header";
import Footer from "./Footer";

export default function MainLayout() {
  return (
    <LanguageProvider>
      {/* تغییر مهم: bg-slate-50 به bg-white تغییر یافت */}
      <div className="min-h-screen flex flex-col bg-white font-sans text-slate-900">
        {/* هدر سایت (Fixed) */}
        <Header />

        {/* بدنه اصلی */}
        <main className="flex-1 w-full flex flex-col pt-[112px] lg:pt-[120px]">
          <Outlet />
        </main>

        {/* فوتر سایت */}
        <Footer />
      </div>
    </LanguageProvider>
  );
}
