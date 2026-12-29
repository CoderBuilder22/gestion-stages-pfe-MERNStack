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
});

export {
  getDossiers,
  getDossierById,
  createDossier,
  updateDossier,
  deleteDossier,
};
