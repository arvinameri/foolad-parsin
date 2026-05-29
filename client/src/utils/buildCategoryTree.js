export const buildCategoryTree = (categories) => {
  const tree = [];
  const map = {};

  // ابتدا تمام دسته‌بندی‌ها را درون یک Map ذخیره می‌کنیم
  categories.forEach((category) => {
    map[category._id] = { ...category, children: [] };
  });

  // سپس بر اساس parent، فرزندان را به والد متصل می‌کنیم
  categories.forEach((category) => {
    // 💡 مشکل اینجا بود! کلمه parentCategory به parent تغییر یافت
    const parentId = category.parent?._id || category.parent;

    if (parentId && map[parentId]) {
      // اگر والد داشت، برود داخل شکم والدش
      map[parentId].children.push(map[category._id]);
    } else {
      // اگر والدی نداشت، به عنوان دسته‌بندی اصلی (Top-Level) در نظر گرفته می‌شود
      tree.push(map[category._id]);
    }
  });

  return tree;
};
