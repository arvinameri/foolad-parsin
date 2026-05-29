// مسیر فایل: client/src/api/pages.js
import client from "./axios";

// دریافت محتوای صفحه با اسلاگ (مثلا about-us)
// کاربرد: نمایش در سایت عمومی
export const getPageBySlug = async (slug) => {
  // درخواست به: GET /api/pages/:slug
  const response = await client.get(`/pages/${slug}`);
  return response.data;
};

// لیست تمام صفحات (مخصوص پنل ادمین)
export const getPages = async () => {
  // درخواست به: GET /api/pages
  const response = await client.get("/pages");
  return response.data;
};

// ایجاد صفحه جدید (ادمین)
export const createPage = async (pageData) => {
  // درخواست به: POST /api/pages
  const response = await client.post("/pages", pageData);
  return response.data;
};

// ویرایش صفحه (ادمین)
export const updatePage = async (id, pageData) => {
  // درخواست به: PUT /api/pages/:id
  const response = await client.put(`/pages/${id}`, pageData);
  return response.data;
};

// حذف صفحه (ادمین)
export const deletePage = async (id) => {
  // درخواست به: DELETE /api/pages/:id
  const response = await client.delete(`/pages/${id}`);
  return response.data;
};
