import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";

// خواندن متغیرهای محیطی (برای آدرس دیتابیس)
dotenv.config();

const createAdminUser = async () => {
  try {
    // اتصال به دیتابیس (مطمئن شوید نام متغیر MONGO_URI با فایل .env شما یکی باشد)
    const dbUri = process.env.MONGO_URI || process.env.DATABASE_URL;
    await mongoose.connect(dbUri);
    console.log("✅ MongoDB Connected for Seeding...");

    const adminEmail = "admin@foolad.com";

    // بررسی اینکه آیا ادمین از قبل وجود دارد یا خیر
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log("⚠️ اکانت ادمین از قبل در دیتابیس وجود دارد!");
      console.log(`ایمیل جهت لاگین: ${existingAdmin.email}`);
      process.exit();
    }

    // ایجاد کاربر ادمین
    const adminUser = await User.create({
      full_name: "مدیر سیستم",
      email: adminEmail,
      password: "adminPassword123", // این پسورد توسط مدل User.js به صورت خودکار هش می‌شود
      role: "admin", // 👈 نقش ادمین مستقیماً داده می‌شود
      phone: "09120000000",
      company_name: "مدیریت فولاد",
    });

    console.log("✅ اکانت ادمین با موفقیت ساخته شد!");
    console.log("-----------------------------------");
    console.log(`👤 نام: ${adminUser.full_name}`);
    console.log(`📧 ایمیل: ${adminUser.email}`);
    console.log(`🔑 پسورد: adminPassword123`);
    console.log(`🛡️ نقش: ${adminUser.role}`);
    console.log("-----------------------------------");

    process.exit();
  } catch (error) {
    console.error("❌ خطا در ساخت اکانت ادمین:", error);
    process.exit(1);
  }
};

createAdminUser();
