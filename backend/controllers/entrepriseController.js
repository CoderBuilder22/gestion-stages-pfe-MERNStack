import Entreprise from "../models/Entreprise.js";
import createCrudController from "../utils/crudFactory.js";

const {
  getAll: getEntreprises,
  getById: getEntrepriseById,
  create: createEntreprise,
  update: updateEntreprise,
  remove: deleteEntreprise,
} = createCrudController(Entreprise, {
  entityName: "Entreprise",

  fields: ["nom", "adresse", "secteur", "email"],
});

export {
  getEntreprises,
  getEntrepriseById,
  createEntreprise,
  updateEntreprise,
  deleteEntreprise,
};
