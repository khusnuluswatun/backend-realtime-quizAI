import { Request, Response } from "express";
import * as hasilService from "./hasil.service";
import { sendSuccess } from "../../utils/response";
import { asyncWrapper } from "../../utils/asyncWrapper";

export const getRiwayatController = asyncWrapper(async (req: Request, res: Response) => {
  const data = await hasilService.getRiwayatByUser(req.user!.userId);
  return sendSuccess(res, data, "Berhasil ambil riwayat");
});

export const getDetailHasilController = asyncWrapper(async (req: Request, res: Response) => {
  const data = await hasilService.getDetailHasil(req.params.sesiId, req.user!.userId);
  return sendSuccess(res, data, "Berhasil ambil detail hasil");
});

export const getLeaderboardController = asyncWrapper(async (req: Request, res: Response) => {
  const data = await hasilService.getLeaderboardGlobal();
  return sendSuccess(res, data, "Berhasil ambil leaderboard");
});

export const getHasilBySesiController = asyncWrapper(async (req: Request, res: Response) => {
  const data = await hasilService.getHasilBySesi(req.params.sesiId);
  return sendSuccess(res, data, "Berhasil ambil hasil sesi");
});

export const getDetailHasilMahasiswaController = asyncWrapper(async (req: Request, res: Response) => {
  const data = await hasilService.getDetailHasilMahasiswa(
    req.params.sesiId,
    req.params.userId
  );
  return sendSuccess(res, data, "Berhasil ambil detail hasil mahasiswa");
});

export const getDashboardController = asyncWrapper(async (req: Request, res: Response) => {
  const data = await hasilService.getDashboardStats(
    req.user!.userId,
    req.user!.role
  );
  return sendSuccess(res, data, "Berhasil ambil dashboard stats");
});