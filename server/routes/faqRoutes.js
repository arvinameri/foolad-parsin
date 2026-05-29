import express from "express";
import { getFaqs, createFaq, deleteFaq } from "../controllers/faqController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getFaqs);
router.post("/", protect, admin, createFaq);
router.delete("/:id", protect, admin, deleteFaq);

export default router;
