// client/src/data/categoriesData.js
// ═══════════════════════════════════════════════════════════════════════════
// slug های این فایل باید دقیقاً با categorySlug های دیتابیس مطابقت داشته باشند
// مرجع: FILE_CATEGORY_MAP در seedProducts.js
// ═══════════════════════════════════════════════════════════════════════════

export const CATEGORIES = [
  // ─── ۱. میلگرد ──────────────────────────────────────────────────────────
  {
    id: 1,
    tKey: "cat_rebar",
    slug: "rebar",
    children: [
      { tKey: "rebar_price", slug: "ribbed-rebar" },
      {
        tKey: "rebar_sizes",
        slug: "rebar-sizes",
        children: [
          { tKey: "size_8", slug: "rebar-8" },
          { tKey: "size_10", slug: "rebar-10" },
          { tKey: "size_12", slug: "rebar-12" },
          { tKey: "size_14", slug: "rebar-14" },
          { tKey: "size_16", slug: "rebar-16" },
          { tKey: "size_18", slug: "rebar-18" },
          { tKey: "size_20", slug: "rebar-20" },
          { tKey: "size_22", slug: "rebar-22" },
          { tKey: "size_24", slug: "rebar-24" },
          { tKey: "size_25", slug: "rebar-25" },
          { tKey: "size_26", slug: "rebar-26" },
          { tKey: "size_28", slug: "rebar-28" },
          { tKey: "size_30", slug: "rebar-30" },
          { tKey: "size_32", slug: "rebar-32" },
          { tKey: "size_34", slug: "rebar-34" },
          { tKey: "size_36", slug: "rebar-36" },
          { tKey: "size_38", slug: "rebar-38" },
          { tKey: "size_40", slug: "rebar-40" },
        ],
      },
      { tKey: "rebar_plain", slug: "plain-rebar" },
      { tKey: "rebar_coil", slug: "coiled-rebar" },
      { tKey: "rebar_stirrup", slug: "stirrup-rebar" },
      { tKey: "rebar_trans", slug: "trans-rebar" },
      { tKey: "rebar_alloy", slug: "alloy-rebar" },
      { tKey: "rebar_bed", slug: "ladder-rebar" },
    ],
  },

  // ─── ۲. تیرآهن ─────────────────────────────────────────────────────────
  {
    id: 2,
    tKey: "cat_beam",
    slug: "beam",
    children: [
      { tKey: "beam_ipe", slug: "ipe-beam" },
      {
        tKey: "beam_sizes",
        slug: "beam-sizes",
        children: [
          { tKey: "b_size_12", slug: "beam-12" },
          { tKey: "b_size_14", slug: "beam-14" },
          { tKey: "b_size_16", slug: "beam-16" },
          { tKey: "b_size_18", slug: "beam-18" },
          { tKey: "b_size_20", slug: "beam-20" },
          { tKey: "b_size_22", slug: "beam-22" },
          { tKey: "b_size_24", slug: "beam-24" },
          { tKey: "b_size_27", slug: "beam-27" },
          { tKey: "b_size_30", slug: "beam-30" },
        ],
      },
      { tKey: "beam_hash", slug: "h-beam" },
      { tKey: "beam_honeycomb", slug: "honeycomb-beam" },
    ],
  },

  // ─── ۳. ورق ────────────────────────────────────────────────────────────
  {
    id: 3,
    tKey: "cat_sheet",
    slug: "sheet",
    children: [
      { tKey: "sheet_black", slug: "black-sheet" },
      { tKey: "sheet_oil", slug: "oiled-sheet" },
      { tKey: "sheet_galvanized", slug: "galvanized-sheet" },
      { tKey: "sheet_acid", slug: "acid-washed-sheet" },
      { tKey: "sheet_deck", slug: "deck-sheet" },
      { tKey: "sheet_corrugated", slug: "corrugated-sheet" },
      { tKey: "sheet_color", slug: "colored-sheet" },
      { tKey: "sheet_alum", slug: "aluminum-sheet" },
      { tKey: "sheet_steel", slug: "stainless-sheet" },
      { tKey: "sheet_st52", slug: "st52-sheet" },
      { tKey: "sheet_belt", slug: "steel-belt" },
    ],
  },

  // ─── ۴. لوله ───────────────────────────────────────────────────────────
  {
    id: 4,
    tKey: "cat_pipe",
    slug: "pipe",
    children: [
      { tKey: "pipe_furniture", slug: "furniture-pipe" },
      { tKey: "pipe_well", slug: "casing-pipe" },
      { tKey: "pipe_seamless", slug: "seamless-pipe" },
      { tKey: "pipe_galvanized", slug: "galvanized-pipe" },
      { tKey: "pipe_scaffold", slug: "scaffolding-pipe" },
      { tKey: "pipe_industrial", slug: "industrial-pipe" },
      { tKey: "pipe_gas", slug: "gas-pipe" },
      { tKey: "pipe_spiral", slug: "spiral-pipe" },
    ],
  },

  // ─── ۵. قوطی و پروفیل ──────────────────────────────────────────────────
  {
    id: 5,
    tKey: "cat_profile",
    slug: "profile",
    children: [
      { tKey: "prof_furniture", slug: "furniture-profile" },
      { tKey: "prof_galvanized", slug: "galvanized-profile" },
      { tKey: "prof_column", slug: "column-profile" },
      { tKey: "prof_z", slug: "z-profile" },
      { tKey: "prof_c", slug: "c-profile" },
      { tKey: "prof_abro", slug: "flashing-profile" },
      { tKey: "prof_window", slug: "door-window-profile" },
      { tKey: "prof_industrial", slug: "industrial-profile" },
      { tKey: "prof_pattern", slug: "patterned-profile" },
      { tKey: "prof_stud", slug: "stud-profile" },
    ],
  },

  // ─── ۶. نبشی، ناودانی و سپری ───────────────────────────────────────────
  {
    id: 6,
    tKey: "cat_angle",
    slug: "angle-channel",
    children: [
      { tKey: "angle_price", slug: "steel-angle" },
      { tKey: "channel_price", slug: "steel-channel" },
      { tKey: "tbar_price", slug: "t-bar" },
      { tKey: "stud_price", slug: "steel-stud" },
    ],
  },

  // ─── ۷. توری و سیم ─────────────────────────────────────────────────────
  {
    id: 7,
    tKey: "cat_wire",
    slug: "wire-products",
    children: [
      {
        tKey: "wire_mesh",
        slug: "mesh",
        children: [
          { tKey: "mesh_fence", slug: "fence-mesh" },
          { tKey: "mesh_french", slug: "hexagonal-wire" },
          { tKey: "mesh_chicken", slug: "chicken-wire" },
          { tKey: "mesh_gabion", slug: "gabion-mesh" },
          { tKey: "mesh_press", slug: "crimped-wire" },
          { tKey: "mesh_welded", slug: "welded-mesh" },
        ],
      },
      {
        tKey: "wire_barbed",
        slug: "barbed-wire",
        children: [
          { tKey: "barbed_needle", slug: "circular-barbed" },
          { tKey: "barbed_axe", slug: "razor-wire" },
          { tKey: "barbed_linear", slug: "linear-barbed" },
        ],
      },
      {
        tKey: "wire_fence",
        slug: "fence-post",
        children: [
          { tKey: "fence_two_bend", slug: "double-bent-post" },
          { tKey: "fence_one_bend", slug: "single-bent-post" },
          { tKey: "fence_simple", slug: "simple-fence" },
        ],
      },
      { tKey: "wire_plain", slug: "steel-wire" },
      { tKey: "wire_binding", slug: "binding-wire" },
      { tKey: "wire_truss", slug: "steel-truss" },
      { tKey: "wire_zigzag", slug: "zigzag" },
    ],
  },

  // ─── ۸. شمش ─────────────────────────────────────────────────────────────
  {
    id: 8,
    tKey: "cat_ingot",
    slug: "ingot",
    children: [
      { tKey: "ingot_steel", slug: "steel-ingot" },
      { tKey: "ingot_alloy", slug: "alloy-ingot" },
      { tKey: "ingot_billet", slug: "billet" },
      { tKey: "ingot_bloom", slug: "bloom" },
      { tKey: "ingot_slab", slug: "slab" },
    ],
  },

  // ─── ۹. مواد اولیه ──────────────────────────────────────────────────────
  {
    id: 9,
    tKey: "cat_raw_material",
    slug: "raw-materials",
    children: [
      { tKey: "raw_sponge", slug: "sponge-iron" },
      { tKey: "raw_ferro", slug: "ferro-alloy" },
      { tKey: "raw_scrap", slug: "scrap" },
    ],
  },
];

// ─── تابع جستجوی بازگشتی ──────────────────────────────────────────────────
export const findChildBySlug = (categories, slug) => {
  for (const category of categories) {
    if (category.slug === slug) return category;
    if (category.children) {
      const found = findChildBySlug(category.children, slug);
      if (found) return found;
    }
  }
  return null;
};

// ─── استخراج تمام slug ها (flat) ───────────────────────────────────────────
export const getAllSlugs = (categories = CATEGORIES) => {
  const slugs = [];
  const walk = (items) => {
    for (const item of items) {
      if (item.slug) slugs.push(item.slug);
      if (item.children) walk(item.children);
    }
  };
  walk(categories);
  return slugs;
};
