// مسیر فایل: client/src/api/orders.js
import client from "./axios";

// ============================================================
// 1. ثبت سفارش جدید (استعلام قیمت)
// کاربرد: فرم درخواست قیمت در صفحه محصول و صفحه Checkout
// ورودی: اطلاعات مشتری + لیست محصولات
// ============================================================
export const createOrder = async (orderData) => {
  // درخواست به: POST /api/orders
  const response = await client.post("/orders", orderData);
  return response.data;
};

// ============================================================
// 2. دریافت لیست سفارشات (مخصوص ادمین)
// کاربرد: جدول سفارشات در پنل ادمین
// ورودی: فیلترها (مثلاً { status: 'new', search: 'ali' })
// ============================================================
export const getOrders = async (params = {}) => {
  // درخواست به: GET /api/orders
  const response = await client.get("/orders", { params });
  return response.data;
};

// ============================================================
// 3. دریافت جزئیات یک سفارش خاص (مخصوص ادمین)
// کاربرد: صفحه جزئیات سفارش برای قیمت‌گذاری
// ============================================================
export const getOrderById = async (id) => {
  // درخواست به: GET /api/orders/:id
  const response = await client.get(`/orders/${id}`);
  return response.data;
};

// ============================================================
// 4. آپدیت وضعیت یا قیمت‌گذاری سفارش (مخصوص ادمین)
// کاربرد: وقتی ادمین قیمت می‌دهد یا وضعیت را به 'completed' می‌برد
// ورودی: آیدی و دیتا (مثلا { status: 'quoted', quoted_amount: 1000 })
// ============================================================
export const updateOrder = async (id, updateData) => {
  // درخواست به: PUT /api/orders/:id
  const response = await client.put(`/orders/${id}`, updateData);
  return response.data;
};

// ============================================================
// 5. حذف سفارش (مخصوص ادمین)
// ============================================================
export const deleteOrder = async (id) => {
  // درخواست به: DELETE /api/orders/:id
  const response = await client.delete(`/orders/${id}`);
  return response.data;
};
