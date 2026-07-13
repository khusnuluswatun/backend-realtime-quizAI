import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { upload, handleUploadError } from "../../middlewares/upload.middleware";
import {
  getAllKuisController,
  getKuisByIdController,
  createKuisController,
  updateKuisController,
  deleteKuisController,
  updateSoalController,
  deleteSoalController,
  publishKuisController,
} from "./kuis.controller";

const router = Router();

router.use(authenticate);

// kuis
router.get("/", getAllKuisController);
router.get("/:id", getKuisByIdController);
router.post(
  "/",
  requireRole("ASLAB"),
  upload.single("file"),
  handleUploadError,
  createKuisController
);
router.put("/:id", requireRole("ASLAB"), updateKuisController);
router.delete("/:id", requireRole("ASLAB"), deleteKuisController);
router.patch("/:id/publish", requireRole("ASLAB"), publishKuisController);

// soal
router.put("/:id/soal/:soalId", requireRole("ASLAB"), updateSoalController);
router.delete("/:id/soal/:soalId", requireRole("ASLAB"), deleteSoalController);

export default router;