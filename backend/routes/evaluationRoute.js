import express from "express";

import {
  getEvaluationsByEvaluateur,
  saveEvaluation,
} from "../controllers/evaluationController.js";

const router = express.Router();

router.get("/evaluateur/:evaluateurId", getEvaluationsByEvaluateur);

router.post("/soumettre", saveEvaluation);

export default router;