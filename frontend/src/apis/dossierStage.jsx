import { createCrudApi } from "./crud";

const dossierStageApi = createCrudApi(
  "dossiers",
  "cree-dossier",
  "modifier-dossier",
  "supprimer-dossier",
);

export const getDossiers = dossierStageApi.getAll;
export const getDossierById = dossierStageApi.getById;
export const createDossier = dossierStageApi.create;
export const updateDossier = dossierStageApi.update;
export const deleteDossier = dossierStageApi.remove;