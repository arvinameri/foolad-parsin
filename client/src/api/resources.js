// مسیر فایل: client/src/api/resources.js
import client from "./axios";

/**
 * دریافت منابع (دانلودها، کاتالوگ‌ها و ...)
 * @param {string|null} type - نوع منبع (مثلاً 'catalog', 'certificate')
 * @param {string} search - عبارت جستجو (اختیاری)
 */
export const getResources = async (type = null, search = "") => {
  try {
    const params = {};

    // اگر type مشخص شده باشد و 'all' نباشد، ارسال می‌شود
    if (type && type !== "all") {
      params.type = type;
    }

    // اگر عبارت جستجو وجود داشته باشد، ارسال می‌شود
    if (search) {
      params.search = search;
    }

    const response = await client.get("/resources", { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching resources:", error);
    // در صورت خطا، آرایه خالی برمی‌گردانیم تا UI کرش نکند
    return [];
  }
};

/**
 * دریافت سوالات متداول (FAQ)
 */
export const getFaqs = async () => {
  try {
    const response = await client.get("/faqs");
    return response.data;
  } catch (error) {
    console.error("Error fetching FAQs:", error);
    return [];
  }
};

export default {
  getResources,
  getFaqs,
};
