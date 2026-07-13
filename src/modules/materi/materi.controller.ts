import { Request, Response } from "express";
import * as materiService from "./materi.service";
import { createMateriSchema, updateMateriSchema } from "./materi.schema";
import { sendSuccess, sendError } from "@/utils/response";
import { asyncWrapper } from "@/utils/asyncWrapper";

export const getAllMateriController = asyncWrapper(async (req: Request, res: Response) => {
  const data = await materiService.getAllMateri();
  return sendSuccess(res, data, "Berhasil ambil data materi");
});

export const getMateriByIdController = asyncWrapper(async (req: Request, res: Response) => {
  const data = await materiService.getMateriById(req.params.id);
  return sendSuccess(res, data, "Berhasil ambil detail materi");
});

export const createMateriController = asyncWrapper(async (req: Request, res: Response) => {
  const parsed = createMateriSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Input tidak valid", 400, parsed.error.flatten().fieldErrors);
  }

  const data = await materiService.createMateri(parsed.data, req.user!.userId);
  return sendSuccess(res, data, "Materi berhasil dibuat", 201);
});

export const updateMateriController = asyncWrapper(async (req: Request, res: Response) => {
  const parsed = updateMateriSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Input tidak valid", 400, parsed.error.flatten().fieldErrors);
  }

  const data = await materiService.updateMateri(req.params.id, parsed.data);
  return sendSuccess(res, data, "Materi berhasil diupdate");
});

export const deleteMateriController = asyncWrapper(async (req: Request, res: Response) => {
  await materiService.deleteMateri(req.params.id);
  return sendSuccess(res, null, "Materi berhasil dihapus");
});