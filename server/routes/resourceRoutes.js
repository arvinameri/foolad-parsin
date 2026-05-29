import express from "express";
import {
  getResources,
  createResource,
  deleteResource,
} from "../controllers/resourceController.js";
import { protect, admin } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getResources);
router.post("/", protect, admin, upload.single("file"), createResource);
router.delete("/:id", protect, admin, deleteResource);

export default router;
