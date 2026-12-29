import DossierStage from "../models/DossierStage.js";
import createCrudController from "../utils/crudFactory.js";

const {
  getAll: getDossiers,
  getById: getDossierById,
  create: createDossier,
  update: updateDossier,
  remove: deleteDossier,
} = createCrudController(DossierStage, {
  entityName: "Dossier de stage",

  fields: ["dateCreation", "statut", "remarques", "candidature", "etudiant"],

  populate: [
    {
      path: "etudiant",
      select: "nom prenom email numeroInscription",
    },
    {
      path: "candidature",
      populate: {
        path: "etudiant",
        select: "nom prenom email numeroInscription",
      },
    },
  ],
});

export {
  getDossiers,
  getDossierById,
  createDossier,
  updateDossier,
  deleteDossier,
};
