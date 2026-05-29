import React from "react";
import { useLanguage } from "../../context/LanguageContext";
import { TrendingUp, Globe2, Package, Award } from "lucide-react";

// آمار و ارقام (می‌تواند در آینده از API گرفته شود)
const stats = [
  {
    icon: TrendingUp,
    value: "18+",
    labelKey: "yearsExperience",
    color: "from-blue-500 to-blue-600",
    shadow: "shadow-blue-500/20",
  },
  {
    icon: Globe2,
    value: "50+",
    labelKey: "countriesServed",
    color: "from-cyan-500 to-cyan-600",
    shadow: "shadow-cyan-500/20",
  },
  {
    icon: Package,
    value: "200+",
    labelKey: "productVarieties",
    color: "from-indigo-500 to-indigo-600",
    shadow: "shadow-indigo-500/20",
  },
  {
    icon: Award,
    value: "99%",
    labelKey: "satisfaction",
    color: "from-emerald-500 to-emerald-600",
    shadow: "shadow-emerald-500/20",
  },
];

export default function StatsSection() {
  const { t, isRTL } = useLanguage();

  return (
    <section className="py-20 bg-white relative overflow-hidden">
      {/* Background Pattern (Dot Grid) */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 2px 2px, #1F4788 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div
          className={`grid grid-cols-2 md:grid-cols-4 gap-8 ${isRTL ? "text-right" : ""}`}
        >
          {stats.map((stat, index) => (
            <div
              key={stat.labelKey}
              className="relative group animate-in zoom-in duration-500 fill-mode-backwards"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div
                className={`flex flex-col items-center text-center p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:bg-white hover:border-slate-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 ${isRTL ? "items-center" : ""}`}
              >
                {/* Icon Wrapper */}
                <div
                  className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-6 shadow-lg ${stat.shadow} group-hover:scale-110 transition-transform duration-300`}
                >
                  <stat.icon className="w-8 h-8 text-white" />
                </div>

                {/* Value */}
                <h3 className="text-4xl md:text-5xl font-extrabold text-[#1F4788] mb-2 tracking-tight">
                  {stat.value}
                </h3>

                {/* Label */}
                <p className="text-slate-600 font-medium text-lg">
                  {t(stat.labelKey) ||
                    stat.labelKey.replace(/([A-Z])/g, " $1").trim()}
                  {/* فال‌بک برای ترجمه */}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
