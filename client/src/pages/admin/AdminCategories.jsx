import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Edit,
  Trash2,
  Plus,
  Search,
  Folder,
  Loader2,
  Image as ImageIcon,
} from "lucide-react";
import client from "../../api/axios";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    name_fa: "",
    name_ar: "",
    description: "",
    parent_category: "",
    image: null,
  });
  const [imagePreview, setImagePreview] = useState(null);

  // دریافت آدرس پایه API برای نمایش تصاویر
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await client.get("/categories");
      setCategories(response.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (category = null) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        name: category.name || "",
        name_fa: category.name_fa || "",
        name_ar: category.name_ar || "",
        description: category.description || "",
        parent_category:
          category.parent_category?._id || category.parent_category || "",
        image: null,
      });

      // نمایش تصویر فعلی اگر وجود داشته باشد
      if (category.image) {
        const imgUrl = category.image.startsWith("http")
          ? category.image
          : `${API_URL}/${category.image}`;
        setImagePreview(imgUrl);
      } else {
        setImagePreview(null);
      }
    } else {
      setEditingCategory(null);
      setFormData({
        name: "",
        name_fa: "",
        name_ar: "",
        description: "",
        parent_category: "",
        image: null,
      });
      setImagePreview(null);
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingCategory(null);
    setImagePreview(null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, image: file });
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    try {
      setIsSubmitting(true);

      const data = new FormData();

      // اضافه کردن فیلدهای متنی - فقط مقادیر معتبر
      if (formData.name) data.append("name", formData.name);
      if (formData.name_fa) data.append("name_fa", formData.name_fa);
      if (formData.name_ar) data.append("name_ar", formData.name_ar);
      if (formData.description)
        data.append("description", formData.description);

      // parent_category - فقط اگر انتخاب شده باشد
      if (formData.parent_category) {
        data.append("parent_category", formData.parent_category);
      }

      // فقط اگر فایل جدیدی انتخاب شده باشد
      if (formData.image instanceof File) {
        data.append("image", formData.image);
      }

      // Debug logging
      console.log("📦 Category FormData being sent:");
      for (let pair of data.entries()) {
        console.log(`${pair[0]}: ${pair[1]}`);
      }

      if (editingCategory) {
        await client.put(`/categories/${editingCategory._id}`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Category updated successfully");
      } else {
        await client.post("/categories", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Category created successfully");
      }

      handleCloseDialog();
      await fetchCategories();
    } catch (error) {
      console.error("❌ Submit error:", error);
      console.error("❌ Error response:", error.response?.data);

      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to save category";

      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }

    try {
      await client.delete(`/categories/${id}`);
      toast.success("Category deleted successfully");
      await fetchCategories();
    } catch (error) {
      console.error("Delete error:", error);
      toast.error(error.response?.data?.message || "Failed to delete category");
    }
  };

  // فیلتر کردن بر اساس جستجو
  const filteredCategories = categories.filter(
    (cat) =>
      cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (cat.name_fa && cat.name_fa.includes(searchQuery)) ||
      (cat.name_ar && cat.name_ar.includes(searchQuery)),
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Categories Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage product categories and hierarchies
          </p>
        </div>
        <button
          onClick={() => handleOpenDialog()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-sm"
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {/* Main Card Container */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200">
        {/* Card Content */}
        <div className="p-6">
          {/* Search Section */}
          <div className="mb-6">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Categories Table */}
          <div className="rounded-lg border border-gray-200 overflow-hidden">
            {loading ? (
              <div className="flex justify-center p-8">
                <Loader2 className="animate-spin text-blue-600" size={32} />
              </div>
            ) : filteredCategories.length === 0 ? (
              <div className="text-center p-8 text-gray-500">
                No categories found. Create your first category!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  {/* Table Header */}
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                        Image
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                        Name (English)
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                        Name (Persian)
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                        Name (Arabic)
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                        Slug
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                        Parent
                      </th>
                      <th className="w-12 px-6 py-3 text-left text-sm font-semibold text-gray-700">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  {/* Table Body */}
                  <tbody>
                    {filteredCategories.map((cat) => (
                      <tr
                        key={cat._id}
                        className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                      >
                        {/* Image */}
                        <td className="px-6 py-3">
                          <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center border border-gray-200">
                            {cat.image ? (
                              <img
                                src={`${API_URL}/${cat.image}`}
                                alt={cat.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.src =
                                    "https://via.placeholder.com/50";
                                  e.target.onerror = null;
                                }}
                              />
                            ) : (
                              <Folder className="text-gray-400" size={20} />
                            )}
                          </div>
                        </td>

                        {/* Name English */}
                        <td className="px-6 py-3 font-medium text-gray-900">
                          {cat.name}
                        </td>

                        {/* Name Persian */}
                        <td className="px-6 py-3 text-gray-600" dir="rtl">
                          {cat.name_fa || "-"}
                        </td>

                        {/* Name Arabic */}
                        <td className="px-6 py-3 text-gray-600" dir="rtl">
                          {cat.name_ar || "-"}
                        </td>

                        {/* Slug */}
                        <td className="px-6 py-3 text-gray-500 text-sm">
                          <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                            {cat.slug}
                          </code>
                        </td>

                        {/* Parent Category */}
                        <td className="px-6 py-3">
                          {cat.parent_category?.name ? (
                            <span className="inline-block px-3 py-1 text-xs font-semibold text-blue-700 bg-blue-100 border border-blue-200 rounded">
                              {cat.parent_category.name}
                            </span>
                          ) : (
                            <span className="text-gray-400 text-sm">
                              Main Category
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-3">
                          <div className="relative group">
                            <button className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                              <svg
                                className="w-4 h-4"
                                fill="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
                              </svg>
                            </button>
                            <div className="absolute right-0 mt-0 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10 hidden group-hover:block">
                              <button
                                onClick={() => handleOpenDialog(cat)}
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors"
                              >
                                <Edit size={16} />
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(cat._id, cat.name)}
                                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors border-t border-gray-100"
                              >
                                <Trash2 size={16} />
                                Delete
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Dialog for Add/Edit Category */}
      {isDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg my-8">
            {/* Modal Header */}
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingCategory ? "Edit Category" : "Add New Category"}
              </h2>
              <button
                onClick={handleCloseDialog}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* نام انگلیسی */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name (English) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="e.g. Steel Sheets"
                  required
                />
              </div>

              {/* نام فارسی و عربی (دو ستونه) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name (Persian)
                  </label>
                  <input
                    type="text"
                    value={formData.name_fa}
                    onChange={(e) =>
                      setFormData({ ...formData, name_fa: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none text-right"
                    placeholder="ورق فولادی"
                    dir="rtl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name (Arabic)
                  </label>
                  <input
                    type="text"
                    value={formData.name_ar}
                    onChange={(e) =>
                      setFormData({ ...formData, name_ar: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none text-right"
                    placeholder="صفائح فولاذية"
                    dir="rtl"
                  />
                </div>
              </div>

              {/* توضیحات */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                  rows="3"
                  placeholder="Category description..."
                />
              </div>

              {/* دسته مادر */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Parent Category
                </label>
                <select
                  value={formData.parent_category}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      parent_category: e.target.value,
                    })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="">None (Main Category)</option>
                  {categories
                    .filter((c) => c._id !== editingCategory?._id)
                    .map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} {c.name_fa ? `(${c.name_fa})` : ""}
                      </option>
                    ))}
                </select>
              </div>

              {/* آپلود عکس */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category Image
                </label>
                <div className="flex items-center gap-4">
                  {imagePreview ? (
                    <div className="relative w-20 h-20 rounded-lg overflow-hidden border-2 border-gray-200">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, image: null });
                          setImagePreview(null);
                        }}
                        className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white rounded w-6 h-6 flex items-center justify-center transition-colors"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                      <ImageIcon size={24} className="text-gray-400" />
                    </div>
                  )}

                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Upload JPG, PNG or WebP
                    </p>
                  </div>
                </div>
              </div>

              {/* دکمه‌ها */}
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCloseDialog}
                  disabled={isSubmitting}
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSubmitting
                    ? "Saving..."
                    : editingCategory
                      ? "Update Category"
                      : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
