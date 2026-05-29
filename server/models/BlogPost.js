const mongoose = require("mongoose");

const blogPostSchema = new mongoose.Schema(
  {
    // English
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    excerpt: { type: String, maxlength: 500 },

    // Persian
    title_fa: { type: String, trim: true },
    content_fa: { type: String },
    excerpt_fa: { type: String, maxlength: 500 },

    // Arabic
    title_ar: { type: String, trim: true },
    content_ar: { type: String },
    excerpt_ar: { type: String, maxlength: 500 },

    // Metadata
    slug: { type: String, unique: true, trim: true },
    featured_image: { type: String },
    category: {
      type: String,
      enum: ["news", "industry", "company", "technical", "market"],
      default: "news",
    },
    tags: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },

    // SEO
    meta_title: { type: String, maxlength: 60 },
    meta_description: { type: String, maxlength: 160 },

    // Stats
    views: { type: Number, default: 0 },
    read_time_minutes: { type: Number, default: 5 },

    // Dates
    published_date: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

// Auto-generate slug from title
blogPostSchema.pre("save", function (next) {
  if (this.isModified("title") && !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
  next();
});

// Indexes
blogPostSchema.index({ slug: 1 });
blogPostSchema.index({ category: 1, status: 1 });
blogPostSchema.index({ published_date: -1 });
blogPostSchema.index({ title: "text", title_fa: "text", content: "text" });

module.exports = mongoose.model("BlogPost", blogPostSchema);
