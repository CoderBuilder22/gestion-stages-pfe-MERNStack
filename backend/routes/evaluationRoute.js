import express from "express";

import {
  getEvaluationsByEvaluateur,
  saveEvaluation,
  getNoteFinaleEtudiant,
} from "../controllers/evaluationController.js";

const router = express.Router();

router.get("/evaluateur/:evaluateurId", getEvaluationsByEvaluateur);

router.post("/soumettre", saveEvaluation);

router.get("/etudiant/:etudiantId/note", getNoteFinaleEtudiant);

export default router;