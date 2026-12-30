import api from "./axios";
import { createCrudApi } from "./crud";

const sujetApi = createCrudApi(
  "sujets",
  "cree-sujet",
  "modifier-sujet",
  "supprimer-sujet",
);

export const getSujets = sujetApi.getAll;
export const getSujetById = sujetApi.getById;
export const createSujet = sujetApi.create;
export const updateSujet = sujetApi.update;
export const deleteSujet = sujetApi.remove;

export const getSujetsEnseignant = async (enseignantId) => {
  const response = await api.get(`/sujets/enseignant/${enseignantId}`);
  return response.data;
};
