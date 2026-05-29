import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { ArrowRight, ArrowLeft, Phone, Mail } from "lucide-react";

export default function CTASection() {
  const { t, isRTL } = useLanguage();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section className="relative py-24 overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#1F4788] to-[#2E5FA0]" />

      {/* Decorative Elements (Glow Effects) */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-[#00A9CE]/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 animate-pulse" />
        <div
          className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 animate-pulse"
          style={{ animationDelay: "1s" }}
        />
      </div>

      {/* Pattern Overlay */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4">
        <div
          className={`text-center max-w-3xl mx-auto animate-in zoom-in fade-in duration-700 ${isRTL ? "text-right md:text-center" : ""}`}
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
            {t("getInTouch") || "Ready to Start Your Steel Order?"}
          </h2>
          <p className="text-xl text-white/80 mb-10 leading-relaxed">
            {t("contactInfo") ||
              "Get a competitive quote for your steel requirements. Our team is ready to assist you with product selection, specifications, and logistics."}
          </p>

          <div
            className={`flex flex-col sm:flex-row items-center justify-center gap-4 ${isRTL ? "sm:flex-row-reverse" : ""}`}
          >
            <Link to="/quote-request" className="w-full sm:w-auto">
              <button className="w-full bg-white text-[#1F4788] hover:bg-slate-100 px-8 py-4 text-lg font-bold rounded-xl shadow-lg transition-all hover:shadow-xl hover:-translate-y-1 inline-flex items-center justify-center gap-2">
                {t("requestQuote") || "Request Quote"}
                <Arrow className="h-5 w-5" />
              </button>
            </Link>
            <Link to="/contact" className="w-full sm:w-auto">
              <button className="w-full border-2 border-white/30 text-white hover:bg-white/10 px-8 py-4 text-lg font-semibold rounded-xl backdrop-blur-sm transition-all hover:-translate-y-1 inline-flex items-center justify-center gap-2">
                <Phone className="h-5 w-5" />
                {t("contactUs") || "Contact Us"}
              </button>
            </Link>
          </div>

          {/* Direct Contact Info */}
          <div
            className={`mt-12 flex flex-col sm:flex-row items-center justify-center gap-8 pt-8 border-t border-white/10 ${isRTL ? "sm:flex-row-reverse" : ""}`}
          >
            <a
              href="mailto:sales@fooladparsin.com"
              className={`flex items-center gap-3 text-white/80 hover:text-white transition-colors group ${isRTL ? "flex-row-reverse" : ""}`}
            >
              <div className="p-2 bg-white/10 rounded-full group-hover:bg-white/20 transition-colors">
                <Mail className="h-5 w-5" />
              </div>
              <span className="text-lg">sales@fooladparsin.com</span>
            </a>
            <a
              href="tel:+982112345678"
              className={`flex items-center gap-3 text-white/80 hover:text-white transition-colors group ${isRTL ? "flex-row-reverse" : ""}`}
            >
              <div className="p-2 bg-white/10 rounded-full group-hover:bg-white/20 transition-colors">
                <Phone className="h-5 w-5" />
              </div>
              <span className="text-lg" dir="ltr">
                +98 21 1234 5678
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
