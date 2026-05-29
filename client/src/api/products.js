// client/src/api/products.js
import client from "./axios";

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC
// ─────────────────────────────────────────────────────────────────────────────

export const getProducts = async (params = {}) => {
  const response = await client.get("/products", { params });
  return response.data;
};

export const getCategorySlugs = async () => {
  const response = await client.get("/products/category-slugs");
  return response.data;
};

export const getProductsByFactory = async (params = {}) => {
  const response = await client.get("/products/by-factory", { params });
  return response.data;
};

export const getFeaturedProducts = async () => {
  const response = await client.get("/products/featured");
  return response.data;
};

export const getProductById = async (id) => {
  const response = await client.get(`/products/${id}`);
  return response.data;
};

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN — CRUD
// ─────────────────────────────────────────────────────────────────────────────

export const createProduct = async (productData) => {
  const response = await client.post("/products", productData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const updateProduct = async (id, productData) => {
  const response = await client.put(`/products/${id}`, productData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await client.delete(`/products/${id}`);
  return response.data;
};

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN — Price Override
// ─────────────────────────────────────────────────────────────────────────────

export const overrideProductPrice = async (id, payload) => {
  let body;
  if (typeof payload === "object" && payload !== null) {
    body = payload;
  } else {
    body = { priceOverride: payload };
  }
  const response = await client.patch(`/products/${id}/price-override`, body);
  return response.data;
};

export const toggleProductPrice = async (id, payload) => {
  const response = await client.patch(`/products/${id}/toggle-price`, payload);
  return response.data;
};

// ─────────────────────────────────────────────────────────────────────────────
// SEARCH
// ─────────────────────────────────────────────────────────────────────────────

export const searchProducts = async (query, params = {}) => {
  const res = await client.get("/products/search", {
    params: { q: query, ...params },
  });
  return res.data;
};

// ─────────────────────────────────────────────────────────────────────────────
// DEFAULT EXPORT
// ─────────────────────────────────────────────────────────────────────────────

export default {
  getProducts,
  getCategorySlugs,
  getProductsByFactory,
  getFeaturedProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  overrideProductPrice,
  toggleProductPrice,
  searchProducts,
};
