import SujetPFE from "../models/SujetPFE.js";
import createCrudController from "../utils/crudFactory.js";

const {
  getAll: getSujets,
  getById: getSujetById,
  create: createSujet,
  update: updateSujet,
  remove: deleteSujet,
} = createCrudController(SujetPFE, {
  entityName: "Sujet PFE",

  fields: [
    "titre",
    "description",
    "competences",
    "statut",
    "entreprise",
    "campagne",
    "filiere",
    "enseignant",
  ],

  populate: ["entreprise", "campagne", "filiere", "enseignant"],
});

export { getSujets, getSujetById, createSujet, updateSujet, deleteSujet };
