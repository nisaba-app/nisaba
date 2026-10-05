import express, { Router } from "express";
import { validateSession } from "@/middleware/authorization";
import uploadControllers from "./upload.controllers";
import { parseFile } from "@/lib/multer";
import { validateFile } from "@/middleware/validate";

const router: Router = express.Router();

router.put(
  "/avatar",
  validateSession,
  parseFile.single("avatar"),
  validateFile,
  uploadControllers.uploadAvatar,
);
router.delete("/avatar", validateSession, uploadControllers.deleteAvatar);

export default router;
