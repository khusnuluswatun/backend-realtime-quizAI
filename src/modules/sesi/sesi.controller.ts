import { Request, Response } from "express";
import * as sesiService from "./sesi.service";
import { createSesiSchema } from "./sesi.schema";
import { sendSuccess, sendError } from "../../utils/response";
import { asyncWrapper } from "../../utils/asyncWrapper";

export const createSesiController = asyncWrapper(async (req: Request, res: Response) => {
  const parsed = createSesiSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Input tidak valid", 400, parsed.error.flatten().fieldErrors);
  }

  const data = await sesiService.createSesi(parsed.data);
  return sendSuccess(res, data, "Sesi berhasil dibuat", 201);
});

export const getAllSesiController = asyncWrapper(async (req: Request, res: Response) => {
  const data = await sesiService.getAllSesi();
  return sendSuccess(res, data, "Berhasil ambil data sesi");
});

export const getSesiByIdController = asyncWrapper(async (req: Request, res: Response) => {
  const data = await sesiService.getSesiById(req.params.id);
  return sendSuccess(res, data, "Berhasil ambil detail sesi");
});