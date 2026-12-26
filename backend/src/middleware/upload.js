import multer from "multer";
import { AppError } from "../utils/AppError.js";

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

const uploader = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE, files: 1, fields: 20 },
  fileFilter(req, file, cb) {
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      return cb(new AppError("Only JPG, PNG, GIF or WEBP images are allowed", 400));
    }
    cb(null, true);
  },
});

// Accepts at most one image in the form field `fieldName` and turns multer's
// errors into the same JSON errors as the rest of the API.
// The route also works without a file, and JSON requests pass straight through.
export function uploadImage(fieldName) {
  const handler = uploader.single(fieldName);
  return (req, res, next) => {
    handler(req, res, (err) => {
      if (!err) return next();
      if (err.code === "LIMIT_FILE_SIZE") {
        return next(new AppError("Image is too large. The limit is 5 MB", 413));
      }
      if (err instanceof multer.MulterError) {
        return next(new AppError(`Upload problem: ${err.message}`, 400));
      }
      next(err);
    });
  };
}

// ---- Pictures and videos for frames (Sprint 6) -----------------------------
export const MAX_MEDIA_SIZE = 80 * 1024 * 1024; // 80 MB

const MEDIA_TYPES = [
  ...ALLOWED_TYPES,
  "video/mp4",
  "video/quicktime",
  "video/webm",
];

const mediaUploader = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_MEDIA_SIZE, files: 1, fields: 20 },
  fileFilter(req, file, cb) {
    if (!MEDIA_TYPES.includes(file.mimetype)) {
      return cb(new AppError("Only images (JPG, PNG, GIF, WEBP) or videos (MP4, MOV, WEBM) are allowed", 400));
    }
    cb(null, true);
  },
});

export function uploadMedia(fieldName) {
  const handler = mediaUploader.single(fieldName);
  return (req, res, next) => {
    handler(req, res, (err) => {
      if (!err) return next();
      if (err.code === "LIMIT_FILE_SIZE") {
        return next(new AppError("File is too large. Images up to 5 MB, videos up to 80 MB", 413));
      }
      if (err instanceof multer.MulterError) {
        return next(new AppError(`Upload problem: ${err.message}`, 400));
      }
      next(err);
    });
  };
}
