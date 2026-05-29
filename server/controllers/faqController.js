import asyncHandler from "express-async-handler";
import Faq from "../models/Faq.js";

// @desc    Get all active FAQs
// @route   GET /api/faqs
// @access  Public
const getFaqs = asyncHandler(async (req, res) => {
  const faqs = await Faq.find({ is_active: true }).sort({
    order: 1,
    createdAt: -1,
  });
  res.json(faqs);
});

// @desc    Create a new FAQ
// @route   POST /api/faqs
// @access  Private/Admin
const createFaq = asyncHandler(async (req, res) => {
  const { question, answer, category } = req.body;

  if (!question || !answer) {
    res.status(400);
    throw new Error("Please provide question and answer");
  }

  const faq = await Faq.create({
    question,
    answer,
    category,
  });

  res.status(201).json(faq);
});

// @desc    Delete FAQ
// @route   DELETE /api/faqs/:id
// @access  Private/Admin
const deleteFaq = asyncHandler(async (req, res) => {
  const faq = await Faq.findById(req.params.id);

  if (faq) {
    await faq.deleteOne();
    res.json({ message: "FAQ removed" });
  } else {
    res.status(404);
    throw new Error("FAQ not found");
  }
});

export { getFaqs, createFaq, deleteFaq };
