import { Request, Response, NextFunction } from "express";
import { sendError } from "@/utils/response";

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(`[ERROR] ${err.message}`);

  if (err.message) {
    return sendError(res, err.message, 400);
  }

  return sendError(res, "Internal server error", 500);
};