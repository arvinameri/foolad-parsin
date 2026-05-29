// مسیر فایل: server/controllers/contactController.js
const asyncHandler = require("express-async-handler");
const ContactSubmission = require("../models/ContactSubmission");
const sendEmail = require("../utils/sendEmail");

// ==========================================
// لیست موضوعات مجاز (یکجا تعریف شده)
// ==========================================
const VALID_SUBJECTS = [
  "general",
  "products",
  "quote",
  "pricing",
  "shipping",
  "partnership",
  "complaint",
  "technical",
  "other",
];

// ==========================================
// نقشه فارسی موضوعات (برای ایمیل و نمایش)
// ==========================================
const SUBJECT_LABELS = {
  general: "سوالات عمومی",
  products: "اطلاعات محصولات",
  quote: "درخواست پیش‌فاکتور",
  pricing: "مذاکره قیمت و شرایط پرداخت",
  shipping: "حمل و نقل و لجستیک",
  partnership: "همکاری تجاری و نمایندگی",
  complaint: "شکایات و پیگیری سفارش",
  technical: "مشاوره فنی و مهندسی",
  other: "سایر موارد",
};

// ==========================================
// @desc    ثبت پیام جدید از فرم تماس
// @route   POST /api/contact
// @access  Public
// ==========================================
const submitContact = asyncHandler(async (req, res) => {
  const { name, email, phone, company, country, subject, message } = req.body;

  // --- اعتبارسنجی سمت سرور ---
  if (!name || !name.trim()) {
    res.status(400);
    throw new Error("لطفاً نام و نام خانوادگی خود را وارد کنید");
  }

  if (name.trim().length < 3) {
    res.status(400);
    throw new Error("نام و نام خانوادگی باید حداقل ۳ کاراکتر باشد");
  }

  if (!phone || !phone.trim()) {
    res.status(400);
    throw new Error("لطفاً شماره تلفن خود را وارد کنید");
  }

  // اعتبارسنجی شماره تلفن
  const cleanedPhone = phone.replace(/[\s\-()]/g, "");
  if (!/^\+?\d{10,15}$/.test(cleanedPhone)) {
    res.status(400);
    throw new Error("شماره تلفن وارد شده معتبر نیست (حداقل ۱۰ رقم)");
  }

  if (!message || !message.trim()) {
    res.status(400);
    throw new Error("لطفاً متن پیام خود را وارد کنید");
  }

  if (message.trim().length < 10) {
    res.status(400);
    throw new Error("متن پیام باید حداقل ۱۰ کاراکتر باشد");
  }

  // اعتبارسنجی ایمیل (اختیاری ولی اگر وارد شد باید معتبر باشد)
  if (email && email.trim()) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400);
      throw new Error("فرمت ایمیل وارد شده صحیح نیست");
    }
  }

  if (!subject) {
    res.status(400);
    throw new Error("لطفاً موضوع درخواست خود را انتخاب کنید");
  }

  // اگر موضوع ارسالی معتبر نبود، روی general بذار
  const finalSubject = VALID_SUBJECTS.includes(subject) ? subject : "general";

  // --- ذخیره در دیتابیس ---
  const submission = await ContactSubmission.create({
    name: name.trim(),
    email: email && email.trim() ? email.trim().toLowerCase() : undefined,
    phone: phone.trim(),
    company: company && company.trim() ? company.trim() : undefined,
    country: country || undefined,
    subject: finalSubject,
    message: message.trim(),
    status: "new",
  });

  console.log(
    `📩 New contact submission: ${submission.name} | ${finalSubject} | ID: ${submission._id}`,
  );

  res.status(201).json({
    success: true,
    message:
      "پیام شما با موفقیت دریافت شد. کارشناسان ما به زودی با شما تماس خواهند گرفت.",
    id: submission._id,
  });
});

// ==========================================
// @desc    دریافت تمام پیام‌ها (ادمین)
// @route   GET /api/contact
// @access  Private/Admin
// ==========================================
const getContacts = asyncHandler(async (req, res) => {
  const filter = {};

  // فیلتر بر اساس وضعیت
  if (req.query.status && req.query.status !== "all") {
    filter.status = req.query.status;
  }

  // فیلتر بر اساس موضوع
  if (req.query.subject && req.query.subject !== "all") {
    filter.subject = req.query.subject;
  }

  // فیلتر بر اساس داشتن ایمیل
  if (req.query.hasEmail === "true") {
    filter.email = { $exists: true, $ne: null, $ne: "" };
  } else if (req.query.hasEmail === "false") {
    filter.$or = [
      { email: { $exists: false } },
      { email: null },
      { email: "" },
    ];
  }

  // جستجوی متنی
  if (req.query.search) {
    const searchRegex = { $regex: req.query.search, $options: "i" };
    filter.$or = [
      { name: searchRegex },
      { email: searchRegex },
      { company: searchRegex },
      { phone: searchRegex },
      { message: searchRegex },
      { country: searchRegex },
    ];
  }

  // صفحه‌بندی
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 50;
  const skip = (page - 1) * limit;

  const [contacts, totalCount] = await Promise.all([
    ContactSubmission.find(filter)
      .sort({ created_date: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ContactSubmission.countDocuments(filter),
  ]);

  // آمار سریع وضعیت‌ها
  const stats = await ContactSubmission.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  const statusCounts = {
    total: totalCount,
    new: 0,
    read: 0,
    replied: 0,
    archived: 0,
  };

  stats.forEach((s) => {
    if (statusCounts.hasOwnProperty(s._id)) {
      statusCounts[s._id] = s.count;
    }
  });

  res.json({
    contacts,
    pagination: {
      page,
      limit,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
    },
    statusCounts,
  });
});

// ==========================================
// @desc    تغییر وضعیت / یادداشت ادمین
// @route   PUT /api/contact/:id/status
// @access  Private/Admin
// ==========================================
const updateContactStatus = asyncHandler(async (req, res) => {
  const contact = await ContactSubmission.findById(req.params.id);

  if (!contact) {
    res.status(404);
    throw new Error("پیام مورد نظر یافت نشد");
  }

  const { status, admin_notes } = req.body;

  if (status) {
    const validStatuses = ["new", "read", "replied", "archived"];
    if (!validStatuses.includes(status)) {
      res.status(400);
      throw new Error("وضعیت وارد شده معتبر نیست");
    }
    contact.status = status;
  }

  if (admin_notes !== undefined) {
    contact.admin_notes = admin_notes;
  }

  const updatedContact = await contact.save();

  res.json({
    success: true,
    contact: updatedContact,
  });
});

// ==========================================
// @desc    ارسال پاسخ ایمیلی به کاربر
// @route   POST /api/contact/:id/reply
// @access  Private/Admin
// ==========================================
const replyToContact = asyncHandler(async (req, res) => {
  const contact = await ContactSubmission.findById(req.params.id);

  if (!contact) {
    res.status(404);
    throw new Error("پیام مورد نظر یافت نشد");
  }

  const { replyMessage, replySubject } = req.body;

  if (!replyMessage || !replyMessage.trim()) {
    res.status(400);
    throw new Error("متن پاسخ نمی‌تواند خالی باشد");
  }

  // لیبل فارسی موضوع
  const subjectLabel = SUBJECT_LABELS[contact.subject] || contact.subject;

  // قالب HTML ایمیل پاسخ
  const messageHtml = `
    <div style="font-family: 'Segoe UI', Tahoma, Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 12px; overflow: hidden; direction: rtl;">
      
      <!-- هدر -->
      <div style="background: linear-gradient(135deg, #1F4788 0%, #2d5aa0 100%); padding: 30px 25px; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 22px; font-weight: 700;">
          فولاد پارسین
        </h1>
        <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 13px;">
          پاسخ به درخواست شما
        </p>
      </div>
      
      <!-- بدنه -->
      <div style="padding: 30px 25px; direction: rtl; text-align: right;">
        
        <p style="color: #333; font-size: 15px; margin-top: 0;">
          <strong>${contact.name}</strong> عزیز، سلام
        </p>
        
        <p style="color: #666; font-size: 14px; line-height: 1.8;">
          از اینکه با ما تماس گرفتید سپاسگزاریم. در خصوص درخواست شما با موضوع 
          «<strong>${subjectLabel}</strong>» پاسخ زیر تقدیم می‌شود:
        </p>
        
        <!-- باکس پاسخ -->
        <div style="background-color: #f8fafc; border-right: 4px solid #1F4788; padding: 20px; margin: 25px 0; border-radius: 8px 0 0 8px;">
          <p style="margin: 0; color: #333; white-space: pre-wrap; line-height: 1.8; font-size: 14px;">
${replyMessage.trim()}
          </p>
        </div>

        <hr style="border: none; border-top: 1px solid #eee; margin: 25px 0;">
        
        <!-- پیام اصلی کاربر -->
        <div style="background: #f9fafb; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
          <p style="font-size: 11px; color: #999; margin: 0 0 8px; font-weight: 600;">
            📩 پیام اصلی شما:
          </p>
          <p style="font-size: 13px; color: #777; margin: 0; line-height: 1.6;">
            ${contact.message.length > 300 ? contact.message.substring(0, 300) + "..." : contact.message}
          </p>
        </div>

        <!-- اطلاعات تماس شرکت -->
        <div style="background: #1F4788; color: white; padding: 20px; border-radius: 10px; text-align: center; margin-top: 25px;">
          <p style="margin: 0 0 5px; font-size: 14px; font-weight: bold;">فولاد پارسین</p>
          <p style="margin: 0 0 3px; font-size: 12px; opacity: 0.9;">تلفن: ۰۲۱-۱۲۳۴۵۶۷۸</p>
          <p style="margin: 0; font-size: 12px; opacity: 0.9;">ایمیل: info@fooladparsin.com</p>
        </div>

        <!-- فوتر -->
        <div style="text-align: center; padding-top: 20px; margin-top: 20px; border-top: 1px solid #f0f0f0;">
          <p style="font-size: 11px; color: #bbb; margin: 0;">
            این ایمیل به صورت خودکار ارسال شده است. لطفاً مستقیماً به این ایمیل پاسخ ندهید.
          </p>
        </div>
      </div>
    </div>
  `;

  // ارسال ایمیل (فقط اگر کاربر ایمیل داشت)
  let emailSent = false;
  if (contact.email) {
    try {
      await sendEmail({
        email: contact.email,
        subject:
          replySubject ||
          `پاسخ به درخواست شما - ${subjectLabel} | فولاد پارسین`,
        message: replyMessage.trim(),
        html: messageHtml,
      });
      emailSent = true;
      console.log(`📧 Reply email sent to: ${contact.email}`);
    } catch (emailError) {
      console.error("📧 Email sending failed:", emailError.message);
      res.status(500);
      throw new Error(
        "خطا در ارسال ایمیل. لطفاً تنظیمات SMTP سرور را بررسی کنید. جزئیات: " +
          emailError.message,
      );
    }
  }

  // ذخیره پاسخ در تاریخچه
  if (!contact.replies) contact.replies = [];
  contact.replies.push({
    message: replyMessage.trim(),
    subject: replySubject || `پاسخ به درخواست شما - ${subjectLabel}`,
    sentAt: new Date(),
    sentBy: "admin",
  });

  // آپدیت وضعیت پیام
  contact.status = "replied";

  // اضافه کردن یادداشت خودکار
  const timestamp = new Date().toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const autoNote = `[پاسخ ارسال شد - ${timestamp}${emailSent ? " ✅ ایمیل ارسال شد" : " ⚠️ بدون ایمیل"}]\n${replyMessage.trim()}`;

  contact.admin_notes = contact.admin_notes
    ? contact.admin_notes + "\n\n---\n\n" + autoNote
    : autoNote;

  await contact.save();

  res.json({
    success: true,
    emailSent,
    message: emailSent
      ? `پاسخ با موفقیت به ${contact.email} ایمیل شد`
      : "پاسخ ذخیره شد (کاربر ایمیلی ثبت نکرده بود)",
  });
});

// ==========================================
// @desc    حذف پیام
// @route   DELETE /api/contact/:id
// @access  Private/Admin
// ==========================================
const deleteContact = asyncHandler(async (req, res) => {
  const contact = await ContactSubmission.findById(req.params.id);

  if (!contact) {
    res.status(404);
    throw new Error("پیام مورد نظر یافت نشد");
  }

  await contact.deleteOne();

  console.log(`🗑️ Contact deleted: ${contact.name} | ID: ${contact._id}`);

  res.json({
    success: true,
    message: "پیام با موفقیت حذف شد",
  });
});

module.exports = {
  submitContact,
  getContacts,
  updateContactStatus,
  deleteContact,
  replyToContact,
};
