import { createCrudApi } from "./crud";

const filiereApi = createCrudApi(
  "filieres",
  "cree-filiere",
  "modifier-filiere",
  "supprimer-filiere",
);

export const getFilieres = filiereApi.getAll;
export const getFiliereById = filiereApi.getById;
export const createFiliere = filiereApi.create;
export const updateFiliere = filiereApi.update;
export const deleteFiliere = filiereApi.remove;
