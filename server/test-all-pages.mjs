// server/test-all-pages.mjs
import { chromium } from "playwright";

const PAGES = [
  { slug: "plain-rebar", url: "https://ahanmelal.com/rebar/plain-rebar-price" },
  { slug: "rebar", url: "https://ahanmelal.com/rebar/rebar-price" },
  { slug: "coil-rebar", url: "https://ahanmelal.com/rebar/coil-rebar-price" },
  { slug: "khamut", url: "https://ahanmelal.com/rebar/khamut-price" },
  { slug: "trans-rebar", url: "https://ahanmelal.com/rebar/trans-rebar-price" },
  { slug: "ipe-beam", url: "https://ahanmelal.com/beam/ipe-beam-price" },
  { slug: "h-beam", url: "https://ahanmelal.com/beam/h-beam-price" },
  { slug: "black-sheet", url: "https://ahanmelal.com/sheet/black-sheet-price" },
  {
    slug: "galvanized-sheet",
    url: "https://ahanmelal.com/sheet/galvanized-sheet-price",
  },
  {
    slug: "acid-washed-sheet",
    url: "https://ahanmelal.com/sheet/acid-washed-sheet-price",
  },
  {
    slug: "checkered-sheet",
    url: "https://ahanmelal.com/sheet/checkered-sheet-price",
  },
  { slug: "oiled-sheet", url: "https://ahanmelal.com/sheet/oiled-sheet-price" },
  {
    slug: "colored-sheet",
    url: "https://ahanmelal.com/sheet/colored-sheet-price",
  },
  {
    slug: "aluminum-sheet",
    url: "https://ahanmelal.com/sheet/aluminum-sheet-price",
  },
  {
    slug: "stainless-steel-sheet",
    url: "https://ahanmelal.com/sheet/stainless-steel-sheet-price",
  },
  {
    slug: "furniture-pipe",
    url: "https://ahanmelal.com/pipe/furniture-pipe-price",
  },
  { slug: "well-pipe", url: "https://ahanmelal.com/pipe/well-pipe-price" },
  {
    slug: "seamless-pipe",
    url: "https://ahanmelal.com/pipe/seamless-pipe-price",
  },
  {
    slug: "galvanized-pipe",
    url: "https://ahanmelal.com/pipe/galvanized-pipe-price",
  },
  {
    slug: "scaffolding-pipe",
    url: "https://ahanmelal.com/pipe/scaffolding-pipe-price",
  },
  {
    slug: "industrial-profile",
    url: "https://ahanmelal.com/profile/industrial-profile-price",
  },
  {
    slug: "furniture-profile",
    url: "https://ahanmelal.com/profile/furniture-profile-price",
  },
  {
    slug: "galvanized-profile",
    url: "https://ahanmelal.com/profile/galvanized-profile-price",
  },
  { slug: "angle", url: "https://ahanmelal.com/angle/angle-price" },
  { slug: "channel", url: "https://ahanmelal.com/channel/channel-price" },
  { slug: "t-bar", url: "https://ahanmelal.com/tbar/t-bar-price" },
  { slug: "wire-mesh", url: "https://ahanmelal.com/mesh/wire-mesh-price" },
  { slug: "truss", url: "https://ahanmelal.com/truss/truss-price" },
  { slug: "barbed-wire", url: "https://ahanmelal.com/wire/barbed-wire-price" },
  { slug: "steel-ingot", url: "https://ahanmelal.com/ingot/steel-ingot-price" },
  { slug: "sponge-iron", url: "https://ahanmelal.com/ingot/sponge-iron-price" },
];

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.route("**/*.{png,jpg,jpeg,gif,webp,svg,woff,woff2,ttf}", (r) =>
  r.abort(),
);

const results = [];

for (const { slug, url } of PAGES) {
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 20000 });

    const found = await page.$(".box-table-price").catch(() => null);
    if (!found) {
      results.push({
        slug,
        status: "❌ جدول پیدا نشد",
        factories: 0,
        products: 0,
      });
      continue;
    }

    const stats = await page.$$eval(".box-table-price", (containers) => {
      let factories = 0,
        products = 0;
      for (const c of containers) {
        const rows = c.querySelectorAll(".tr.trbody");
        if (rows.length > 0) {
          factories++;
          products += rows.length;
        }
      }
      return { factories, products };
    });

    results.push({
      slug,
      status: stats.products > 0 ? "✅" : "⚠️  محصول صفر",
      factories: stats.factories,
      products: stats.products,
    });

    // تأخیر کوتاه
    await page.waitForTimeout(1000 + Math.random() * 1000);
  } catch (err) {
    results.push({
      slug,
      status: `❌ خطا: ${err.message.slice(0, 40)}`,
      factories: 0,
      products: 0,
    });
  }
}

await browser.close();

// ── نمایش خلاصه ─────────────────────────────────────────────────────────────
console.log("\n" + "═".repeat(65));
console.log("📊 نتیجه تست همه ۳۸ صفحه");
console.log("═".repeat(65));

let ok = 0,
  warn = 0,
  fail = 0;
for (const r of results) {
  console.log(
    `${r.status.padEnd(4)} ${r.slug.padEnd(28)} | کارخانه: ${String(r.factories).padStart(2)} | محصول: ${String(r.products).padStart(3)}`,
  );
  if (r.status.startsWith("✅")) ok++;
  else if (r.status.startsWith("⚠️")) warn++;
  else fail++;
}

console.log("═".repeat(65));
console.log(`✅ موفق: ${ok}  |  ⚠️  خالی: ${warn}  |  ❌ خطا: ${fail}`);
console.log("═".repeat(65));
