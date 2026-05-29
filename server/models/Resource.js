import mongoose from "mongoose";

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: [
        "datasheets",
        "certificates",
        "brochures",
        "case-studies",
        "price-lists",
      ],
      required: true,
      index: true,
    },
    file_path: {
      type: String, // مسیر فایل آپلود شده
      required: true,
    },
    file_type: {
      type: String,
      default: "PDF", // PDF, Excel, etc.
    },
    file_size: {
      type: String, // مثلا "2.4 MB" (می‌تواند اتوماتیک محاسبه شود)
    },
    language: {
      type: String,
      enum: ["English", "Persian", "Arabic"],
      default: "English",
    },
    download_count: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: { createdAt: "created_date", updatedAt: "updated_date" },
  },
);

const Resource = mongoose.model("Resource", resourceSchema);
export default Resource;
