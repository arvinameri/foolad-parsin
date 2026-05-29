const cron = require("node-cron");
const { exec } = require("child_process");
const path = require("path");

const SCRAPER_PATH = path.join(__dirname, "autoScraper.js");
const UPDATER_PATH = path.join(__dirname, "updatePrices.js");

function runCommand(command) {
  return new Promise((resolve, reject) => {
    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error(stderr);
        reject(error);
      } else {
        console.log(stdout);
        resolve();
      }
    });
  });
}

async function runFullUpdate() {
  const now = new Date().toLocaleString("fa-IR");
  console.log(`\n${"=".repeat(60)}`);
  console.log(`🚀 شروع به‌روزرسانی خودکار - ${now}`);
  console.log("=".repeat(60));

  try {
    console.log("\n📥 مرحله 1: اسکریپ 86 صفحه...\n");
    await runCommand(`node "${SCRAPER_PATH}"`);

    console.log("\n💾 مرحله 2: آپدیت دیتابیس...\n");
    await runCommand(`node "${UPDATER_PATH}"`);

    console.log("\n✅ به‌روزرسانی با موفقیت انجام شد");
  } catch (err) {
    console.error("\n❌ خطا در به‌روزرسانی:", err.message);
  }
}

// روزی 3 بار: 8 صبح، 1 ظهر، 6 عصر
cron.schedule("0 8,13,18 * * *", runFullUpdate, {
  timezone: "Asia/Tehran",
});

console.log("⏰ زمان‌بند فعال شد - اجرا در ساعت‌های 8، 13 و 18");
console.log("برای توقف: Ctrl+C\n");

// اجرای فوری برای تست (اختیاری - حذفش کن اگه نمیخوای)
// runFullUpdate();
