import express from "express";

import {
  getEntreprises,
  getEntrepriseById,
  createEntreprise,
  updateEntreprise,
  deleteEntreprise,
} from "../controllers/entrepriseController.js";

const router = express.Router();

router.post("/cree-entreprise", createEntreprise);
router.get("/", getEntreprises);
router.get("/:id", getEntrepriseById);
router.put("/modifier-entreprise/:id", updateEntreprise);
router.delete("/supprimer-entreprise/:id", deleteEntreprise);

export default router;
