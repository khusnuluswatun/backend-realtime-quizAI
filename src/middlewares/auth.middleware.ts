import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "@/config/env";
import { sendError } from "@/utils/response";

export interface JwtPayload {
  userId: string;
  role: "ASLAB" | "MAHASISWA";
}

// extend Request biar bisa akses req.user di controller
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  // header Authorization: Bearer [token]
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return sendError(res, "Akses ditolak — token tidak ada", 401);
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    req.user = payload;
    next();
  } catch {
    return sendError(res, "Token tidak valid atau sudah expired", 401);
  }
};