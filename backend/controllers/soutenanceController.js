import Soutenance from "../models/Soutenance.js";
import createCrudController from "../utils/crudFactory.js";

const {
  getAll: getSoutenances,
  getById: getSoutenanceById,
  create: createSoutenance,
  update: updateSoutenance,
  remove: deleteSoutenance,
} = createCrudController(Soutenance, {
  entityName: "Soutenance",

  fields: ["date", "heure", "salle", "statut", "dossierStage"],

  populate: [
    {
      path: "dossierStage",
      populate: {
        path: "etudiant",
        select: "nom prenom email numeroInscription",
      },
    },
  ],
});

export {
  getSoutenances,
  getSoutenanceById,
  createSoutenance,
  updateSoutenance,
  deleteSoutenance,
};
