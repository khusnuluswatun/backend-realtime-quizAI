import { Request, Response } from "express";
import * as authService from "./auth.service";
import { registerSchema, loginSchema, refreshSchema } from "./auth.schema";
import { sendSuccess, sendError } from "@/utils/response";
import { asyncWrapper } from "@/utils/asyncWrapper";

export const registerController = asyncWrapper(async (req: Request, res: Response) => {
  // validasi input pakai Zod
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Input tidak valid", 400, parsed.error.flatten().fieldErrors);
  }

  const user = await authService.register(parsed.data);
  return sendSuccess(res, user, "Registrasi berhasil", 201);
});

export const loginController = asyncWrapper(async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Input tidak valid", 400, parsed.error.flatten().fieldErrors);
  }

  const result = await authService.login(parsed.data);
  return sendSuccess(res, result, "Login berhasil");
});

export const refreshController = asyncWrapper(async (req: Request, res: Response) => {
  const parsed = refreshSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Input tidak valid", 400, parsed.error.flatten().fieldErrors);
  }

  const result = await authService.refresh(parsed.data.refreshToken);
  return sendSuccess(res, result, "Token diperbarui");
});

export const logoutController = asyncWrapper(async (req: Request, res: Response) => {
  const parsed = refreshSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Input tidak valid", 400, parsed.error.flatten().fieldErrors);
  }

  await authService.logout(parsed.data.refreshToken);
  return sendSuccess(res, null, "Logout berhasil");
});