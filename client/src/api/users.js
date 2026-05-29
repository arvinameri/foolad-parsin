// مسیر فایل: client/src/api/users.js
import client from "./axios";

// دریافت لیست همه کاربران
export const getUsers = async () => {
  const response = await client.get("/users");
  return response.data;
};

// ساخت کاربر جدید (توسط ادمین)
export const createUser = async (userData) => {
  const response = await client.post("/users", userData);
  return response.data;
};

// ویرایش اطلاعات کاربر
export const updateUser = async (id, userData) => {
  const response = await client.put(`/users/${id}`, userData);
  return response.data;
};

// حذف کاربر
export const deleteUser = async (id) => {
  const response = await client.delete(`/users/${id}`);
  return response.data;
};
