// مسیر فایل: client/src/api/contact.js
import client from "./axios";

export const submitContact = async (data) => {
  const response = await client.post("/contact", data);
  return response.data;
};

export const getContacts = async (params = {}) => {
  const response = await client.get("/contact", { params });
  return response.data;
};

export const updateContactStatus = async (id, status) => {
  const response = await client.put(`/contact/${id}/status`, { status });
  return response.data;
};

// تابع جدید برای ارسال پاسخ
export const replyToContact = async (id, replyData) => {
  // replyData شامل { replyMessage, replySubject }
  const response = await client.post(`/contact/${id}/reply`, replyData);
  return response.data;
};

export const deleteContact = async (id) => {
  const response = await client.delete(`/contact/${id}`);
  return response.data;
};

export default {
  submitContact,
  getContacts,
  updateContactStatus,
  deleteContact,
  replyToContact,
};
