import multer from "multer";
import { sendError } from "@/utils/response";
import { Request, Response, NextFunction } from "express";

const MAX_SIZE = parseInt(process.env.MAX_FILE_SIZE_MB || "20") * 1024 * 1024;
const storage = multer.memoryStorage();

const fileFilter = (
  req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowed = ["application/pdf", "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation"];

  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("File harus berformat PDF atau PPT/PPTX"));
  }
};

export const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE },
  fileFilter,
});

// middleware handle error multer
export const handleUploadError = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return sendError(res, `File terlalu besar, maksimal ${process.env.MAX_FILE_SIZE_MB}MB`, 400);
    }
    return sendError(res, err.message, 400);
  }
  if (err) {
    return sendError(res, err.message, 400);
  }
  next();
};