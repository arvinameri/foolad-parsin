import React from "react";
import { useLanguage } from "../../context/LanguageContext";
import { motion } from "framer-motion"; // اگر framer-motion ندارید، با animate-in جایگزین می‌کنم (این نسخه بدون وابستگی است)
import {
  Award,
  ShieldCheck,
  FileCheck,
  Globe2,
  Layers,
  CheckCircle2,
} from "lucide-react";

const certifications = [
  {
    name: "ISO 9001:2015",
    description: "Quality Management System",
    icon: Award,
  },
  {
    name: "ISO 14001:2015",
    description: "Environmental Management",
    icon: Globe2,
  },
  { name: "ASTM", description: "American Society for Testing", icon: Layers },
  {
    name: "API",
    description: "American Petroleum Institute",
    icon: ShieldCheck,
  },
  { name: "CE", description: "European Conformity", icon: CheckCircle2 },
  {
    name: "SGS",
    description: "Société Générale de Surveillance",
    icon: FileCheck,
  },
];

export default function CertificationsSection() {
  const { isRTL, t } = useLanguage();

  return (
    <section className="py-20 bg-slate-900 overflow-hidden relative">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className={`text-center mb-16 ${isRTL ? "md:text-center" : ""}`}>
          <span className="text-[#00A9CE] font-bold text-sm uppercase tracking-wider mb-2 block animate-in slide-in-from-bottom-2 fade-in duration-700">
            {t("qualityAssurance") || "Quality Assurance"}
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 animate-in slide-in-from-bottom-3 fade-in duration-700">
            {t("certifications") || "Certifications & Compliance"}
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg animate-in slide-in-from-bottom-4 fade-in duration-700">
            We adhere to strict international standards to ensure the highest
            quality for our global partners.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {certifications.map((cert, index) => (
            <div
              key={cert.name}
              className="group relative bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 text-center hover:bg-slate-800 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#00A9CE]/10 border border-slate-700/50 hover:border-[#00A9CE]/30 animate-in zoom-in fade-in fill-mode-backwards"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="w-14 h-14 mx-auto bg-gradient-to-br from-[#1F4788] to-[#00A9CE] rounded-xl flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                <cert.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-white font-semibold text-sm mb-2 group-hover:text-[#00A9CE] transition-colors">
                {cert.name}
              </h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                {cert.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
