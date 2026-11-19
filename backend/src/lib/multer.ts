import { isAllowedAvatarFile, MAX_AVATAR_FILE_SIZE } from "@/config";
import multer from "multer";

function validateFileType(
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) {
  if (isAllowedAvatarFile(file.originalname, file.mimetype))
    return cb(null, true);
  return cb(Error("Invalid file type"));
}

export const parseFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_AVATAR_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    validateFileType(file, cb);
  },
});
