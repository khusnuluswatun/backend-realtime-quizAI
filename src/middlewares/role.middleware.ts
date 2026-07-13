import { Request, Response, NextFunction } from "express";
import { sendError } from "@/utils/response";

export const requireRole = (...roles: ("ASLAB" | "MAHASISWA")[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return sendError(res, "Akses ditolak — belum login", 401);
    }

    if (!roles.includes(req.user.role)) {
      return sendError(res, "Akses ditolak — role tidak sesuai", 403);
    }

    next();
  };
};