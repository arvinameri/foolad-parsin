// client/src/context/LanguageContext.jsx
import React, {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
} from "react";
import { translations } from "./translations";

const LanguageContext = createContext();

const FONT_CLASSES = {
  en: "font-sans",
  fa: "font-sans", // در tailwind وزیرمتن تنظیم شده است
  ar: "font-sans",
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("language") || "fa"; // پیش‌فرض فارسی
    }
    return "fa";
  });

  const isRTL = language === "fa" || language === "ar";

  useLayoutEffect(() => {
    localStorage.setItem("language", language);
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    document.documentElement.lang = language;

    // پاک کردن کلاس‌های قبلی و اعمال کلاس فونت جدید
    document.body.classList.remove("font-sans", "font-vazir", "font-cairo");
    const fontClass = FONT_CLASSES[language] || "font-sans";
    document.body.classList.add(fontClass);
  }, [language, isRTL]);

  const t = (key) => {
    const translation = translations[language]?.[key];
    if (translation !== undefined) return translation;
    if (language === "ar") return translations.en?.[key] || key;
    return key;
  };

  const changeLanguage = (newLanguage) => {
    if (["en", "fa", "ar"].includes(newLanguage)) {
      setLanguage(newLanguage);
    }
  };

  const value = { language, isRTL, setLanguage: changeLanguage, t };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider.");
  }
  return context;
}

export default LanguageContext;
