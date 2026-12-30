import api from "./axios";

// GET EVALUATIONS OF AN ENSEIGNANT OR TUTEUR

export const getEvaluationsByEvaluateur = async (evaluateurId) => {
  const response = await api.get(`/evaluations/evaluateur/${evaluateurId}`);

  return response.data;
};

// CREATE OR UPDATE EVALUATION

export const saveEvaluation = async (data) => {
  const response = await api.post("/evaluations/soumettre", data);

  return response.data;
};
