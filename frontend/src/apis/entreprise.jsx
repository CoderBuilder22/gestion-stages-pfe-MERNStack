import { createCrudApi } from "./crud";

const entrepriseApi = createCrudApi(
  "entreprises",
  "cree-entreprise",
  "modifier-entreprise",
  "supprimer-entreprise",
);

export const getEntreprises = entrepriseApi.getAll;
export const getEntrepriseById = entrepriseApi.getById;
export const createEntreprise = entrepriseApi.create;
export const updateEntreprise = entrepriseApi.update;
export const deleteEntreprise = entrepriseApi.remove;
