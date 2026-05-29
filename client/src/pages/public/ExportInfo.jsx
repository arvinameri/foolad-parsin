import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import {
  Globe2,
  Ship,
  Plane,
  Truck,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

// اطلاعات ثابت (چون معمولاً این‌ها به ندرت تغییر می‌کنند نیاز به API نیست)
const exportCapacity = {
  annualVolume: "500,000+ MT",
  destinations: "50+ Countries",
  shippingMethods: ["Sea Freight", "Air Freight", "Land Transport"],
  ports: ["Bandar Abbas", "Shahid Rajaee", "Imam Khomeini"],
};

const shippingMethods = [
  {
    icon: Ship,
    name: "Sea Freight",
    description:
      "Most economical option for bulk orders. Transit time: 15-45 days depending on destination.",
  },
  {
    icon: Plane,
    name: "Air Freight",
    description:
      "Fastest delivery for urgent orders. Transit time: 3-7 days to major airports.",
  },
  {
    icon: Truck,
    name: "Land Transport",
    description:
      "Direct delivery to neighboring countries. Transit time: 5-15 days.",
  },
];

const paymentTerms = [
  { term: "L/C at Sight", description: "Letter of Credit payable at sight" },
  {
    term: "L/C 30/60/90 Days",
    description: "Deferred payment letter of credit",
  },
  { term: "T/T", description: "30% advance, 70% against BL" },
  { term: "CAD", description: "Cash Against Documents" },
];

const incoterms = [
  {
    code: "FOB",
    name: "Free On Board",
    description: "Seller delivers goods on board the vessel at the named port.",
  },
  {
    code: "CIF",
    name: "Cost, Insurance & Freight",
    description:
      "Seller pays cost and freight plus insurance to destination port.",
  },
  {
    code: "CFR",
    name: "Cost & Freight",
    description: "Seller pays cost and freight to destination port.",
  },
  {
    code: "EXW",
    name: "Ex Works",
    description: "Buyer takes responsibility from seller's premises.",
  },
  {
    code: "DDP",
    name: "Delivered Duty Paid",
    description: "Seller delivers goods cleared for import at destination.",
  },
];

const documents = [
  "Commercial Invoice",
  "Packing List",
  "Bill of Lading / Airway Bill",
  "Certificate of Origin",
  "Mill Test Certificate (MTC)",
  "Inspection Certificate (SGS/BV)",
  "Insurance Certificate",
  "Fumigation Certificate",
];

const regions = [
  {
    name: "Middle East",
    countries: [
      "UAE",
      "Saudi Arabia",
      "Qatar",
      "Kuwait",
      "Oman",
      "Bahrain",
      "Iraq",
    ],
  },
  {
    name: "Europe",
    countries: [
      "Germany",
      "Italy",
      "Spain",
      "UK",
      "France",
      "Netherlands",
      "Poland",
    ],
  },
  {
    name: "Asia",
    countries: [
      "India",
      "China",
      "Japan",
      "South Korea",
      "Thailand",
      "Vietnam",
      "Indonesia",
    ],
  },
  {
    name: "Africa",
    countries: [
      "Egypt",
      "South Africa",
      "Nigeria",
      "Kenya",
      "Morocco",
      "Algeria",
    ],
  },
  {
    name: "Americas",
    countries: ["USA", "Canada", "Brazil", "Mexico", "Argentina", "Chile"],
  },
];

export default function ExportInfo() {
  const { t, isRTL } = useLanguage();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen bg-slate-50 animate-in fade-in duration-500">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-[#1F4788] to-[#2E5FA0] py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?w=1920&q=80"
            alt="Global Shipping"
            className="w-full h-full object-cover opacity-20"
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4">
          <div
            className={`max-w-3xl ${isRTL ? "mr-auto text-right" : ""} animate-in slide-in-from-bottom-4 duration-700`}
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
              {t("exportInfo") || "Export Information"}
            </h1>
            <p className="text-xl text-white/80 leading-relaxed">
              Comprehensive information about our global export capabilities,
              shipping methods, payment terms, and documentation requirements.
            </p>
          </div>
        </div>
      </section>

      {/* Export Capacity */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              {
                value: exportCapacity.annualVolume,
                label: "Annual Export Volume",
              },
              { value: exportCapacity.destinations, label: "Countries Served" },
              { value: "3", label: "Major Ports" },
              { value: "24/7", label: "Support Available" },
            ].map((stat, index) => (
              <div
                key={stat.label}
                className="text-center group animate-in zoom-in duration-500"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <h3 className="text-3xl md:text-4xl font-bold text-[#1F4788] mb-2 group-hover:scale-110 transition-transform">
                  {stat.value}
                </h3>
                <p className="text-slate-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shipping Methods */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div
            className={`text-center mb-16 ${isRTL ? "text-right md:text-center" : ""}`}
          >
            <span className="text-[#00A9CE] font-semibold text-sm uppercase tracking-wider">
              Logistics
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2">
              Shipping Methods
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {shippingMethods.map((method, index) => (
              <div
                key={method.name}
                className={`bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all border border-slate-100 group ${
                  isRTL ? "text-right" : ""
                }`}
              >
                <div className="w-16 h-16 bg-gradient-to-br from-[#1F4788] to-[#00A9CE] rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-6 transition-transform">
                  <method.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">
                  {method.name}
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {method.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Payment Terms & Incoterms */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div
            className={`grid grid-cols-1 lg:grid-cols-2 gap-16 ${isRTL ? "lg:flex-row-reverse" : ""}`}
          >
            {/* Payment Terms */}
            <div className={isRTL ? "text-right" : ""}>
              <span className="text-[#00A9CE] font-semibold text-sm uppercase tracking-wider">
                Flexible Options
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2 mb-8">
                Payment Terms
              </h2>
              <div className="space-y-4">
                {paymentTerms.map((item, index) => (
                  <div
                    key={item.term}
                    className={`flex items-start gap-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors ${
                      isRTL ? "flex-row-reverse" : ""
                    }`}
                  >
                    <CreditCard className="w-6 h-6 text-[#00A9CE] flex-shrink-0 mt-1" />
                    <div>
                      <h4 className="font-semibold text-slate-900">
                        {item.term}
                      </h4>
                      <p className="text-slate-600 text-sm">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Incoterms */}
            <div className={isRTL ? "text-right" : ""}>
              <h3 className="text-2xl font-bold text-slate-900 mb-6">
                Incoterms Supported
              </h3>
              <div className="space-y-4">
                {incoterms.map((item, index) => (
                  <div
                    key={item.code}
                    className={`flex items-start gap-4 ${isRTL ? "flex-row-reverse" : ""}`}
                  >
                    <span className="bg-[#1F4788] text-white font-bold px-3 py-1 rounded-lg text-sm min-w-[60px] text-center shadow-sm">
                      {item.code}
                    </span>
                    <div>
                      <h4 className="font-semibold text-slate-900">
                        {item.name}
                      </h4>
                      <p className="text-slate-600 text-sm">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Documentation */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4">
          <div
            className={`text-center mb-16 ${isRTL ? "text-right md:text-center" : ""}`}
          >
            <span className="text-[#00A9CE] font-semibold text-sm uppercase tracking-wider">
              Compliance
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2">
              Export Documentation
            </h2>
            <p className="text-slate-600 mt-4 max-w-2xl mx-auto">
              We provide complete documentation package for smooth customs
              clearance and regulatory compliance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {documents.map((doc, index) => (
              <div
                key={doc}
                className={`bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all flex items-center gap-3 border border-slate-100 ${
                  isRTL ? "flex-row-reverse text-right" : ""
                }`}
              >
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-slate-700 text-sm font-medium">
                  {doc}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Global Reach Map */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div
            className={`text-center mb-16 ${isRTL ? "text-right md:text-center" : ""}`}
          >
            <span className="text-[#00A9CE] font-semibold text-sm uppercase tracking-wider">
              Global Presence
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mt-2">
              Countries We Serve
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {regions.map((region, index) => (
              <div
                key={region.name}
                className={`bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700 hover:bg-slate-800 transition-colors ${
                  isRTL ? "text-right" : ""
                }`}
              >
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-[#00A9CE]">
                  <Globe2 className="w-5 h-5" />
                  {region.name}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {region.countries.map((country) => (
                    <span
                      key={country}
                      className="px-2 py-1 rounded bg-slate-700/50 border border-slate-600 text-slate-300 text-xs"
                    >
                      {country}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-[#1F4788] to-[#2E5FA0]">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Start Exporting?
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
            Contact our export team for personalized assistance with your
            requirements.
          </p>
          <div
            className={`flex flex-col sm:flex-row gap-4 justify-center ${isRTL ? "sm:flex-row-reverse" : ""}`}
          >
            <Link
              to="/contact?subject=Quote%20Request"
              className="inline-flex items-center justify-center gap-2 bg-white text-[#1F4788] hover:bg-slate-100 px-8 py-3 rounded-xl font-bold transition-colors shadow-lg"
            >
              {t("requestQuote") || "Request Quote"}
              <Arrow className={`h-5 w-5 ${isRTL ? "mr-2" : "ml-2"}`} />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center px-8 py-3 rounded-xl font-bold border-2 border-white text-white hover:bg-white/10 transition-colors"
            >
              {t("contactUs") || "Contact Us"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
