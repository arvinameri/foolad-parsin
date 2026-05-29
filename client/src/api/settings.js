import client from "./axios"; // اتصال به کلاینت مرکزی

/**
 * دریافت تنظیمات سایت
 */
export const getSettings = async () => {
  try {
    const response = await client.get("/settings");
    return response.data;
  } catch (error) {
    console.error("Error fetching settings:", error);
    throw error;
  }
};

/**
 * بروزرسانی تنظیمات
 * @param {Object} data
 */
export const updateSettings = async (data) => {
  try {
    const response = await client.put("/settings", data);
    return response.data;
  } catch (error) {
    console.error("Error updating settings:", error);
    throw error;
  }
};

/**
 * آپلود لوگو
 * @param {File} file
 */
export const uploadLogo = async (file) => {
  try {
    const formData = new FormData();
    formData.append("logo", file); // نام فیلد باید با Multer در بک‌اند یکی باشد

    const response = await client.post("/settings/upload-logo", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error uploading logo:", error);
    throw error;
  }
};

export default {
  getSettings,
  updateSettings,
  uploadLogo,
};
