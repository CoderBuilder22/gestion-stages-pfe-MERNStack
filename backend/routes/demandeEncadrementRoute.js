import express from "express";

import {
  getEnseignants,
  createDemandeEncadrement,
  getDemandesEtudiant,
  getDemandesEnseignant,
  updateDemandeStatut,
} from "../controllers/demandeEncadrementController.js";

const router = express.Router();

router.get("/enseignants", getEnseignants);

router.post("/", createDemandeEncadrement);

router.get("/etudiant/:etudiantId", getDemandesEtudiant);

router.get("/enseignant/:enseignantId", getDemandesEnseignant);

router.patch("/:demandeId/statut", updateDemandeStatut);

export default router;
