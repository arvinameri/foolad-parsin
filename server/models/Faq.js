import mongoose from "mongoose";

const faqSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "Please add a question"],
      trim: true,
    },
    answer: {
      type: String,
      required: [true, "Please add an answer"],
    },
    category: {
      type: String,
      enum: [
        "general",
        "products",
        "ordering",
        "shipping",
        "quality",
        "support",
      ],
      default: "general",
      index: true,
    },
    order: {
      type: Number,
      default: 0, // برای مرتب‌سازی دستی
    },
    is_active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

const Faq = mongoose.model("Faq", faqSchema);
export default Faq;
