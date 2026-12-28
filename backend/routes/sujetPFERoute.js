import express from "express";

import {
  getSujets,
  getSujetById,
  createSujet,
  updateSujet,
  deleteSujet,
} from "../controllers/sujetPFEController.js";

const router = express.Router();

router.post("/cree-sujet", createSujet);
router.get("/", getSujets);
router.get("/:id", getSujetById);
router.put("/modifier-sujet/:id", updateSujet);
router.delete("/supprimer-sujet/:id", deleteSujet);

export default router;
