import express from "express";

import {
  getCandidatures,
  getCandidatureById,
  createCandidature,
  updateCandidature,
  deleteCandidature,
} from "../controllers/candidatureController.js";

const router = express.Router();

router.post("/cree-candidature", createCandidature);
router.get("/", getCandidatures);
router.get("/:id", getCandidatureById);
router.put("/modifier-candidature/:id", updateCandidature);
router.delete("/supprimer-candidature/:id", deleteCandidature);

export default router;
