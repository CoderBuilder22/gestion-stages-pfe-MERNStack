import Soutenance from "../models/Soutenance.js";
import createCrudController from "../utils/crudFactory.js";

const populateSoutenance = [
  {
    path: "dossierStage",
    populate: {
      path: "etudiant",
      select: "nom prenom email numeroInscription",
    },
  },
  {
    path: "participants",
    select: "nom prenom email type",
  },
];

const {
  getAll: getSoutenances,
  getById: getSoutenanceById,
  create: createSoutenance,
  update: updateSoutenance,
  remove: deleteSoutenance,
} = createCrudController(Soutenance, {
  entityName: "Soutenance",

  fields: ["date", "heure", "salle", "statut", "dossierStage", "participants"],

  populate: populateSoutenance,
});

export {
  getSoutenances,
  getSoutenanceById,
  createSoutenance,
  updateSoutenance,
  deleteSoutenance,
};
