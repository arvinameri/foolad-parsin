// مسیر فایل: client/src/api/inquiries.js
import client from "./axios";

// دریافت لیست پیام‌ها
export const getInquiries = async (params = {}) => {
  // درخواست به: GET /api/contact
  const response = await client.get("/contact", { params });
  return response.data;
};

// دریافت جزئیات یک پیام خاص
export const getInquiryById = async (id) => {
  // درخواست به: GET /api/contact/:id
  const response = await client.get(`/contact/${id}`);
  return response.data;
};

// تغییر وضعیت پیام (مثلاً خوانده شده)
export const updateInquiryStatus = async (id, status) => {
  // ⚠️ نکته مهم: در بک‌‌اند مسیر آپدیت وضعیت /:id/status تعریف شده است
  const response = await client.put(`/contact/${id}/status`, { status });
  return response.data;
};

// حذف پیام
export const deleteInquiry = async (id) => {
  // درخواست به: DELETE /api/contact/:id
  const response = await client.delete(`/contact/${id}`);
  return response.data;
};

// ارسال پیام جدید (برای فرم تماس در سایت اصلی استفاده می‌شود)
export const createInquiry = async (data) => {
  // درخواست به: POST /api/contact
  const response = await client.post("/contact", data);
  return response.data;
};
