import Candidature from "../models/Candidature.js";
import createCrudController from "../utils/crudFactory.js";

const {
  getAll: getCandidatures,
  getById: getCandidatureById,
  create: createCandidature,
  update: updateCandidature,
  remove: deleteCandidature,
} = createCrudController(Candidature, {
  entityName: "Candidature",

  fields: [
    "dateCandidature",
    "statut",
    "decision",
    "etudiant",
    "offreStage",
    "sujetPFE",
  ],

  populate: ["etudiant", "offreStage", "sujetPFE"],
});

export {
  getCandidatures,
  getCandidatureById,
  createCandidature,
  updateCandidature,
  deleteCandidature,
};
