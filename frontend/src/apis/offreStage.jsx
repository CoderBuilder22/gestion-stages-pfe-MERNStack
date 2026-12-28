import { createCrudApi } from "./crud";

const offreApi = createCrudApi(
  "offres",
  "cree-offre",
  "modifier-offre",
  "supprimer-offre",
);

export const getOffres = offreApi.getAll;
export const getOffreById = offreApi.getById;
export const createOffre = offreApi.create;
export const updateOffre = offreApi.update;
export const deleteOffre = offreApi.remove;
