import express from "express";

import {
  getOffres,
  getOffreById,
  createOffre,
  updateOffre,
  deleteOffre,
} from "../controllers/offreStageController.js";

const router = express.Router();

router.post("/cree-offre", createOffre);
router.get("/", getOffres);
router.get("/:id", getOffreById);
router.put("/modifier-offre/:id", updateOffre);
router.delete("/supprimer-offre/:id", deleteOffre);

export default router;
