import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import client from "../../api/axios"; // اتصال به کلاینت مرکزی
import {
  User,
  Search,
  Plus,
  Edit,
  Trash2,
  XCircle,
  CheckCircle,
  Loader2,
  Shield,
  Mail,
} from "lucide-react";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "user",
  });

  const [editingUserId, setEditingUserId] = useState(null);

  // Fetch users on mount
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const response = await client.get("/users");
      setUsers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast.error("خطا در بارگذاری کاربران");
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setIsEditMode(false);
    setEditingUserId(null);
    setFormData({
      full_name: "",
      email: "",
      password: "",
      role: "user",
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (user) => {
    setIsEditMode(true);
    setEditingUserId(user._id);
    setFormData({
      full_name: user.full_name || "",
      email: user.email || "",
      password: "",
      role: user.role || "user",
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUserId(null);
    setFormData({
      full_name: "",
      email: "",
      password: "",
      role: "user",
    });
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.full_name.trim()) {
      toast.error("نام کامل الزامی است");
      return;
    }
    if (!formData.email.trim()) {
      toast.error("ایمیل الزامی است");
      return;
    }
    if (!isEditMode && !formData.password.trim()) {
      toast.error("رمز عبور برای کاربر جدید الزامی است");
      return;
    }

    try {
      setIsSubmitting(true);
      let submitData = {
        full_name: formData.full_name.trim(),
        email: formData.email.trim(),
        role: formData.role,
      };

      if (formData.password.trim()) {
        submitData.password = formData.password;
      }

      if (isEditMode) {
        await client.put(`/users/${editingUserId}`, submitData);
        toast.success("کاربر با موفقیت ویرایش شد");
      } else {
        await client.post("/users", submitData);
        toast.success("کاربر جدید ایجاد شد");
      }

      handleCloseModal();
      await fetchUsers();
    } catch (error) {
      console.error("Submit error:", error);
      toast.error(
        error.response?.data?.message ||
          (isEditMode ? "خطا در ویرایش کاربر" : "خطا در ایجاد کاربر"),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`آیا از حذف کاربر "${userName}" اطمینان دارید؟`)) {
      return;
    }

    try {
      await client.delete(`/users/${userId}`);
      toast.success("کاربر حذف شد");
      setUsers(users.filter((u) => u._id !== userId));
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("خطا در حذف کاربر");
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      !searchQuery ||
      user.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const roleColors = {
    admin: "bg-purple-100 text-purple-700 border-purple-200",
    editor: "bg-blue-100 text-blue-700 border-blue-200",
    user: "bg-slate-100 text-slate-700 border-slate-200",
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "-";
    }
  };

  const getInitials = (fullName, email) => {
    if (fullName) {
      return fullName
        .split(" ")
        .map((n) => n.charAt(0))
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    return email?.charAt(0).toUpperCase() || "?";
  };

  return (
    <div className="space-y-6">
      {/* Page Header - مشابه AdminCategories */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">مدیریت کاربران</h1>
          <p className="text-sm text-gray-500 mt-1">
            لیست کاربران و مدیریت سطح دسترسی‌ها
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          افزودن کاربر
        </button>
      </div>

      {/* Main Users Card */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200">
        {/* Card Content */}
        <div className="p-6">
          {/* Search Section */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="جستجو بر اساس نام یا ایمیل..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Users Table */}
          <div className="rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                {/* Table Header */}
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      کاربر
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      ایمیل
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      نقش
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      تاریخ عضویت
                    </th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">
                      عملیات
                    </th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody className="divide-y divide-gray-100">
                  {isLoading ? (
                    <tr>
                      <td colSpan={5} className="text-center py-12">
                        <div className="flex justify-center items-center gap-2 text-slate-500">
                          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                          در حال بارگذاری...
                        </div>
                      </td>
                    </tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-12 text-gray-500"
                      >
                        کاربری یافت نشد.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => (
                      <tr
                        key={user._id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center text-sm font-bold shadow-sm border border-blue-100">
                              {getInitials(user.full_name, user.email)}
                            </div>
                            <span className="font-medium text-gray-900">
                              {user.full_name || "بدون نام"}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-600 text-sm">
                          <div className="flex items-center gap-2">
                            <Mail className="w-3 h-3 text-gray-400" />
                            {user.email}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                              roleColors[user.role] ||
                              "bg-slate-100 text-slate-700 border-slate-200"
                            }`}
                          >
                            {user.role === "admin" && (
                              <Shield className="w-3 h-3 mr-1" />
                            )}
                            {user.role || "user"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-500 text-sm">
                          {formatDate(user.created_date)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end items-center gap-2">
                            <button
                              onClick={() => handleOpenEditModal(user)}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="ویرایش کاربر"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() =>
                                handleDeleteUser(
                                  user._id,
                                  user.full_name || user.email,
                                )
                              }
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="حذف کاربر"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full my-8 animate-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">
                {isEditMode ? "ویرایش کاربر" : "افزودن کاربر جدید"}
              </h2>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-full"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نام کامل <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={formData.full_name}
                    onChange={(e) =>
                      handleInputChange("full_name", e.target.value)
                    }
                    placeholder="John Doe"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ایمیل <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder="john@example.com"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  رمز عبور{" "}
                  {!isEditMode && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    handleInputChange("password", e.target.value)
                  }
                  placeholder={
                    isEditMode ? "برای حفظ رمز فعلی خالی بگذارید" : "رمز عبور"
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  dir="ltr"
                />
                {isEditMode && (
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    اگر نمی‌خواهید رمز تغییر کند، این فیلد را خالی بگذارید.
                  </p>
                )}
              </div>

              {/* Role Select */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نقش کاربری <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <select
                    value={formData.role}
                    onChange={(e) => handleInputChange("role", e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white appearance-none"
                  >
                    <option value="user">User (کاربر عادی)</option>
                    <option value="editor">Editor (ویرایشگر)</option>
                    <option value="admin">Admin (مدیر کل)</option>
                  </select>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 pt-4 mt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-6 py-2 bg-blue-900 hover:bg-blue-800 disabled:bg-blue-400 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors shadow-lg shadow-blue-900/20"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isEditMode ? "ذخیره تغییرات" : "ایجاد کاربر"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
