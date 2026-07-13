import { Router } from "express";
import { authenticate } from "@/middlewares/auth.middleware";
import { requireRole } from "@/middlewares/role.middleware";
import {
  getAllMateriController,
  getMateriByIdController,
  createMateriController,
  updateMateriController,
  deleteMateriController,
} from "./materi.controller";

const router = Router();

router.use(authenticate);

router.get("/", getAllMateriController);
router.get("/:id", getMateriByIdController);

router.post("/", requireRole("ASLAB"), createMateriController);
router.put("/:id", requireRole("ASLAB"), updateMateriController);
router.delete("/:id", requireRole("ASLAB"), deleteMateriController);

export default router;