import express from "express";

import {
  getSoutenances,
  getSoutenanceById,
  createSoutenance,
  updateSoutenance,
  deleteSoutenance,
} from "../controllers/soutenanceController.js";

const router = express.Router();

router.post("/cree-soutenance", createSoutenance);
router.get("/", getSoutenances);
router.get("/:id", getSoutenanceById);
router.put("/modifier-soutenance/:id", updateSoutenance);
router.delete("/supprimer-soutenance/:id", deleteSoutenance);

export default router;
