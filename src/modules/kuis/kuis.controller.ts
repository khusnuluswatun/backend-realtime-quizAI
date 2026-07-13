import { Request, Response } from "express";
import * as kuisService from "./kuis.service";
import { generateSoalFromPDF } from "./ai.service";
import { createKuisSchema, updateKuisSchema, updateSoalSchema } from "./kuis.schema";
import { sendSuccess, sendError } from "../../utils/response";
import { asyncWrapper } from "../../utils/asyncWrapper";

export const getAllKuisController = asyncWrapper(async (req: Request, res: Response) => {
  const data = await kuisService.getAllKuis();
  return sendSuccess(res, data, "Berhasil ambil data kuis");
});

export const getKuisByIdController = asyncWrapper(async (req: Request, res: Response) => {
  const data = await kuisService.getKuisById(req.params.id);
  return sendSuccess(res, data, "Berhasil ambil detail kuis");
});

export const createKuisController = asyncWrapper(async (req: Request, res: Response) => {
  if (!req.file) {
    return sendError(res, "File PDF wajib diupload", 400);
  }

  const parsed = createKuisSchema.safeParse({
    ...req.body,
    durasiDetik: req.body.durasiDetik ? parseInt(req.body.durasiDetik) : 20,
  });
  if (!parsed.success) {
    return sendError(res, "Input tidak valid", 400, parsed.error.flatten().fieldErrors);
  }

  const kuis = await kuisService.createKuis(parsed.data, req.user!.userId);
  // jalankan AI di background — tidak di-await
  const jumlahSoal = parseInt(process.env.AI_JUMLAH_SOAL || "5");
  generateSoalFromPDF(req.file.buffer, parsed.data.materiId, kuis.id, jumlahSoal);

  return sendSuccess(
    res,
    kuis,
    "Kuis berhasil dibuat, soal sedang digenerate AI di background",
    201
  );
});

export const updateKuisController = asyncWrapper(async (req: Request, res: Response) => {
  const parsed = updateKuisSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Input tidak valid", 400, parsed.error.flatten().fieldErrors);
  }

  const data = await kuisService.updateKuis(req.params.id, parsed.data);
  return sendSuccess(res, data, "Kuis berhasil diupdate");
});

export const deleteKuisController = asyncWrapper(async (req: Request, res: Response) => {
  await kuisService.deleteKuis(req.params.id);
  return sendSuccess(res, null, "Kuis berhasil dihapus");
});

export const updateSoalController = asyncWrapper(async (req: Request, res: Response) => {
  const parsed = updateSoalSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Input tidak valid", 400, parsed.error.flatten().fieldErrors);
  }

  const data = await kuisService.updateSoal(req.params.soalId, parsed.data);
  return sendSuccess(res, data, "Soal berhasil diupdate");
});

export const deleteSoalController = asyncWrapper(async (req: Request, res: Response) => {
  await kuisService.deleteSoal(req.params.soalId);
  return sendSuccess(res, null, "Soal berhasil dihapus");
});

export const publishKuisController = asyncWrapper(async (req: Request, res: Response) => {
  const data = await kuisService.publishKuis(req.params.id);
  return sendSuccess(res, data, "Kuis berhasil dipublish");
});