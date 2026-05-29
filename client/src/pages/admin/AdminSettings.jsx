import React, { useEffect, useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import client from "../../api/axios"; // کلاینت مرکزی
import { toast } from "sonner";
import {
  Settings,
  Building,
  Mail,
  Globe,
  Shield,
  Save,
  Loader2,
  Upload,
  AlertCircle,
} from "lucide-react";

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState("general");
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // استیت اولیه تنظیمات
  const [settings, setSettings] = useState({
    companyName: "",
    tagline: "",
    email: "",
    phone: "",
    address: "",
    salesEmail: "",
    supportEmail: "",
    enableFarsi: true,
    enableArabic: true,
    gaTrackingId: "",
    metaTitle: "",
    metaDescription: "",
    logo: "", // مسیر لوگو
  });

  // دریافت آدرس پایه برای نمایش لوگو
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // دریافت تنظیمات از سرور
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        setError(null);

        // درخواست به بک‌‌اند (روت /api/settings)
        // نکته: اگر تنظیمات وجود نداشت، بک‌‌اند باید یک آبجکت خالی یا دیفالت برگرداند
        const response = await client.get("/settings");

        // اگر تنظیماتی موجود بود، مرج کن. در غیر این صورت از مقادیر پیش‌فرض استفاده کن
        if (response.data) {
          setSettings((prev) => ({ ...prev, ...response.data }));
        }
      } catch (err) {
        console.error("Settings Load Error:", err);
        setError("خطا در بارگذاری تنظیمات. لطفاً اتصال سرور را بررسی کنید.");
        toast.error("خطا در دریافت تنظیمات");
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleChange = (field, value) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);

    try {
      // ارسال تنظیمات به سرور (PUT /api/settings)
      await client.put("/settings", settings);
      toast.success("تنظیمات با موفقیت ذخیره شد");
    } catch (err) {
      console.error("Save Settings Error:", err);
      setError("خطا در ذخیره تنظیمات. لطفاً مجدداً تلاش کنید.");
      toast.error("خطا در ذخیره تنظیمات");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // آپلود فایل باید جداگانه یا همراه با دیتا باشد.
    // در اینجا فرض می‌کنیم یک اندپوینت اختصاصی یا همان PUT settings با FormData داریم.
    // برای سادگی و استاندارد بودن، از یک اندپوینت اختصاصی آپلود استفاده می‌کنیم
    // یا آن را به صورت base64 می‌فرستیم. اما بهترین روش آپلود فایل است.

    setIsSaving(true);
    const formData = new FormData();
    formData.append("logo", file);

    try {
      // درخواست آپلود به /api/settings/upload-logo
      const response = await client.post("/settings/upload-logo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // آپدیت مسیر لوگو در استیت
      setSettings((prev) => ({ ...prev, logo: response.data.logoPath }));
      toast.success("لوگو با موفقیت آپلود شد");
    } catch (err) {
      console.error("Upload Error:", err);
      toast.error("خطا در آپلود لوگو");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-3" />
          <p className="text-slate-600">در حال بارگذاری تنظیمات...</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "general", label: "عمومی", icon: Building },
    { id: "contact", label: "تماس", icon: Mail },
    { id: "languages", label: "زبان‌ها", icon: Globe },
    { id: "seo", label: "سئو و آنالیتیکس", icon: Shield },
  ];

  return (
    <AdminLayout title="تنظیمات سایت">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Settings className="h-8 w-8 text-slate-700" />
        <div>
          <h1 className="text-2xl font-bold text-slate-900">تنظیمات</h1>
          <p className="text-slate-600 text-sm mt-1">
            مدیریت اطلاعات اصلی و پیکربندی سایت
          </p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 mb-6">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex gap-2 border-b border-slate-200 overflow-x-auto mb-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "text-blue-600 border-blue-600 bg-blue-50"
                  : "text-slate-600 border-transparent hover:text-slate-900"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content: General */}
      {activeTab === "general" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6 animate-in fade-in">
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-4">
              اطلاعات شرکت
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  نام شرکت
                </label>
                <input
                  type="text"
                  value={settings.companyName}
                  onChange={(e) => handleChange("companyName", e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="مثال: فولاد تجارت پارسین"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  شعار (Tagline)
                </label>
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) => handleChange("tagline", e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="مثال: پیشرو در صادرات فولاد"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <label className="block text-sm font-semibold text-slate-700 mb-4">
              لوگوی شرکت
            </label>
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-gray-100 rounded-xl flex items-center justify-center border border-gray-200 overflow-hidden">
                {settings.logo ? (
                  <img
                    src={
                      settings.logo.startsWith("http")
                        ? settings.logo
                        : `${API_URL}/${settings.logo}`
                    }
                    alt="Logo"
                    className="w-full h-full object-contain p-2"
                  />
                ) : (
                  <span className="text-gray-400 font-bold text-xl">LOGO</span>
                )}
              </div>
              <label className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer shadow-sm">
                <Upload className="h-4 w-4" />
                آپلود لوگوی جدید
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: Contact */}
      {activeTab === "contact" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6 animate-in fade-in">
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-4">
              اطلاعات تماس
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  ایمیل اصلی
                </label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  شماره تماس
                </label>
                <input
                  type="tel"
                  value={settings.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                آدرس فیزیکی
              </label>
              <textarea
                value={settings.address}
                onChange={(e) => handleChange("address", e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  ایمیل فروش
                </label>
                <input
                  type="email"
                  value={settings.salesEmail}
                  onChange={(e) => handleChange("salesEmail", e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  ایمیل پشتیبانی
                </label>
                <input
                  type="email"
                  value={settings.supportEmail}
                  onChange={(e) => handleChange("supportEmail", e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  dir="ltr"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: Languages */}
      {activeTab === "languages" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 animate-in fade-in">
          <h3 className="text-lg font-bold text-slate-800 mb-6">
            تنظیمات زبان
          </h3>
          <div className="space-y-4">
            {/* English (Always Active) */}
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
              <div>
                <p className="font-medium text-slate-900">English (انگلیسی)</p>
                <p className="text-sm text-slate-500">زبان پیش‌فرض سیستم</p>
              </div>
              <div className="w-12 h-6 bg-green-500 rounded-full flex items-center justify-end pr-1 opacity-50 cursor-not-allowed">
                <div className="w-5 h-5 bg-white rounded-full" />
              </div>
            </div>

            {/* Persian */}
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
              <div>
                <p className="font-medium text-slate-900">فارسی (Persian)</p>
                <p className="text-sm text-slate-500">
                  پشتیبانی از راست‌چین (RTL)
                </p>
              </div>
              <button
                onClick={() =>
                  handleChange("enableFarsi", !settings.enableFarsi)
                }
                className={`w-12 h-6 rounded-full flex items-center transition-colors px-1 ${
                  settings.enableFarsi
                    ? "bg-green-500 justify-end"
                    : "bg-slate-300 justify-start"
                }`}
              >
                <div className="w-5 h-5 bg-white rounded-full shadow-sm" />
              </button>
            </div>

            {/* Arabic */}
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
              <div>
                <p className="font-medium text-slate-900">العربية (Arabic)</p>
                <p className="text-sm text-slate-500">
                  پشتیبانی از راست‌چین (RTL)
                </p>
              </div>
              <button
                onClick={() =>
                  handleChange("enableArabic", !settings.enableArabic)
                }
                className={`w-12 h-6 rounded-full flex items-center transition-colors px-1 ${
                  settings.enableArabic
                    ? "bg-green-500 justify-end"
                    : "bg-slate-300 justify-start"
                }`}
              >
                <div className="w-5 h-5 bg-white rounded-full shadow-sm" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: SEO */}
      {activeTab === "seo" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6 animate-in fade-in">
          <h3 className="text-lg font-bold text-slate-800 mb-4">
            سئو و آنالیتیکس
          </h3>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              شناسه گوگل آنالیتیکس (GA Tracking ID)
            </label>
            <input
              type="text"
              value={settings.gaTrackingId}
              onChange={(e) => handleChange("gaTrackingId", e.target.value)}
              placeholder="G-XXXXXXXXXX"
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              dir="ltr"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              عنوان پیش‌فرض سایت (Meta Title)
            </label>
            <input
              type="text"
              value={settings.metaTitle}
              onChange={(e) => handleChange("metaTitle", e.target.value)}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              توضیحات پیش‌فرض (Meta Description)
            </label>
            <textarea
              value={settings.metaDescription}
              onChange={(e) => handleChange("metaDescription", e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>
        </div>
      )}

      {/* Save Button */}
      <div className="flex justify-end pt-4">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-6 py-3 bg-[#1F4788] text-white rounded-lg hover:bg-[#2E5FA0] disabled:bg-slate-400 transition-colors font-semibold shadow-lg shadow-blue-900/20"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              در حال ذخیره...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              ذخیره تنظیمات
            </>
          )}
        </button>
      </div>
    </AdminLayout>
  );
}
