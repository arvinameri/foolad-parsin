import axios from "axios";

// گرفتن آدرس بک‌اند از متغیرهای محیطی یا تنظیم پیش‌فرض روی پورت 5000
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const API_URL = `${BASE_URL}/api/blog`;

export const blogAPI = {
  getPosts: async (params = {}) => {
    const response = await axios.get(API_URL, { params });
    return response.data;
  },

  getPostBySlug: async (slug) => {
    const response = await axios.get(`${API_URL}/slug/${slug}`);
    return response.data;
  },

  getPostById: async (id) => {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data;
  },

  createPost: async (formData) => {
    const response = await axios.post(API_URL, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  updatePost: async (id, formData) => {
    const response = await axios.put(`${API_URL}/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  deletePost: async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
  },

  incrementViews: async (id) => {
    const response = await axios.post(`${API_URL}/${id}/view`);
    return response.data;
  },

  getRelatedPosts: async (id) => {
    const response = await axios.get(`${API_URL}/${id}/related`);
    return response.data;
  },
};

// ✅ Export جداگانه برای سازگاری با کدهای قدیمی
export const getPosts = blogAPI.getPosts;
export const getPostBySlug = blogAPI.getPostBySlug;
export const getPostById = blogAPI.getPostById;
export const createPost = blogAPI.createPost;
export const updatePost = blogAPI.updatePost;
export const deletePost = blogAPI.deletePost;
export const incrementViews = blogAPI.incrementViews;
export const getRelatedPosts = blogAPI.getRelatedPosts;
