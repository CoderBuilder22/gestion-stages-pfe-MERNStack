import { createCrudApi } from "./crud";

const campagneApi = createCrudApi(
  "campagnes",
  "cree-campagne",
  "modifier-campagne",
  "supprimer-campagne",
);

export const getCampagnes = campagneApi.getAll;
export const getCampagneById = campagneApi.getById;
export const createCampagne = campagneApi.create;
export const updateCampagne = campagneApi.update;
export const deleteCampagne = campagneApi.remove;
