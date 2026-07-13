import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import {
  createSesiController,
  getAllSesiController,
  getSesiByIdController,
} from "./sesi.controller";

const router = Router();

router.use(authenticate);

router.get("/", getAllSesiController);
router.get("/:id", getSesiByIdController);
router.post("/", requireRole("ASLAB"), createSesiController);

export default router;