import { createCrudApi } from "./crud";

const candidatureApi = createCrudApi(
  "candidatures",
  "cree-candidature",
  "modifier-candidature",
  "supprimer-candidature",
);

export const getCandidatures = candidatureApi.getAll;
export const getCandidatureById = candidatureApi.getById;
export const createCandidature = candidatureApi.create;
export const updateCandidature = candidatureApi.update;
export const deleteCandidature = candidatureApi.remove;
