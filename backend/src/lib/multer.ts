import multer from "multer";
import path from "node:path";

const ONE_MB = 1024 * 1024;
const MAX_FILE_SIZE = 1 * ONE_MB;
const ALLOWED_EXTENSIONS = /jpeg|jpg|png|gif|webp/;

function validateFileType(
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) {
  const extension = ALLOWED_EXTENSIONS.test(
    path.extname(file.originalname).toLowerCase(),
  );
  const mimetype = ALLOWED_EXTENSIONS.test(file.mimetype);
  if (extension && mimetype) return cb(null, true);
  return cb(Error("Invalid file type"));
}

export const parseFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    validateFileType(file, cb);
  },
});
