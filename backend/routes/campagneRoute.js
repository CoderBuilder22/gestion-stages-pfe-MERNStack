import express from "express";

import {
  getCampagnes,
  getCampagneById,
  createCampagne,
  updateCampagne,
  deleteCampagne,
} from "../controllers/campagneController.js";

const router = express.Router();

router.post("/cree-campagne", createCampagne);
router.get("/", getCampagnes);
router.get("/:id", getCampagneById);
router.put("/modifier-campagne/:id", updateCampagne);
router.delete("/supprimer-campagne/:id", deleteCampagne);

export default router;
