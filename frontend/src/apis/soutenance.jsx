import { createCrudApi } from "./crud";

const soutenanceApi = createCrudApi(
  "soutenances",
  "cree-soutenance",
  "modifier-soutenance",
  "supprimer-soutenance",
);

export const getSoutenances = soutenanceApi.getAll;
export const getSoutenanceById = soutenanceApi.getById;
export const createSoutenance = soutenanceApi.create;
export const updateSoutenance = soutenanceApi.update;
export const deleteSoutenance = soutenanceApi.remove;
