import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import {
  getRiwayatController,
  getDetailHasilController,
  getLeaderboardController,
  getHasilBySesiController,
  getDetailHasilMahasiswaController,
  getDashboardController,
} from "./hasil.controller";

const router = Router();

router.use(authenticate);

// dashboard — semua role
router.get("/dashboard", getDashboardController);

// leaderboard — semua role
router.get("/leaderboard", getLeaderboardController);

// mahasiswa — riwayat dan detail hasil sendiri
router.get("/riwayat", getRiwayatController);
router.get("/riwayat/:sesiId", getDetailHasilController);

// aslab — review grade
router.get("/sesi/:sesiId", requireRole("ASLAB"), getHasilBySesiController);
router.get("/sesi/:sesiId/mahasiswa/:userId", requireRole("ASLAB"), getDetailHasilMahasiswaController);

export default router;