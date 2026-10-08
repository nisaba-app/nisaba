import express, { Router } from "express";
import { isAuthorized, validateSession } from "@/middleware/authorization";
import uploadControllers from "./upload.controllers";
import { parseFile } from "@/lib/multer";
import { validateFile, validateParams } from "@/middleware/validate";
import { UserIdParamSchema } from "../common/zod-schemas";

const router: Router = express.Router();

router.use(validateSession);

router.put(
  "/avatar",
  parseFile.single("avatar"),
  validateFile,
  uploadControllers.uploadAvatar,
);

router.delete(
  "/avatar",
  isAuthorized("avatar", "delete"),
  uploadControllers.deleteAvatar,
);

router.delete(
  "/avatar/:userId",
  validateParams(UserIdParamSchema),
  isAuthorized("avatar", "delete"),
  uploadControllers.deleteAvatarByUserId,
);

export default router;
