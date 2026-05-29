// client/src/api/categories.js
import client from "./axios";

/**
 * دریافت لیست تمام دسته‌بندی‌ها
 * @param {string} sortBy - فیلد مرتب‌سازی (پیش‌فرض: display_order)
 */
export const getCategories = async (sortBy = "display_order") => {
  try {
    const response = await client.get("/categories", {
      params: { sort: sortBy },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw error;
  }
};

/**
 * دریافت یک دسته‌بندی خاص با ID
 * @param {string} id
 */
export const getCategory = async (id) => {
  try {
    const response = await client.get(`/categories/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching category:", error);
    throw error;
  }
};

/**
 * ایجاد دسته‌بندی جدید
 * نکته: چون عکس دارد، دیتا معمولاً FormData است
 * @param {FormData} data
 */
export const createCategory = async (data) => {
  try {
    const response = await client.post("/categories", data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error creating category:", error);
    throw error;
  }
};

/**
 * ویرایش دسته‌بندی
 * @param {string} id
 * @param {FormData} data
 */
export const updateCategory = async (id, data) => {
  try {
    const response = await client.put(`/categories/${id}`, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error updating category:", error);
    throw error;
  }
};

/**
 * حذف دسته‌بندی
 * @param {string} id
 */
export const deleteCategory = async (id) => {
  try {
    const response = await client.delete(`/categories/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting category:", error);
    throw error;
  }
};

// اکسپورت دیفالت برای راحتی در ایمپورت
export default {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};
