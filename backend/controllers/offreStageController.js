import OffreStage from "../models/OffreStage.js";
import createCrudController from "../utils/crudFactory.js";

const {
  getAll: getOffres,
  getById: getOffreById,
  create: createOffre,
  update: updateOffre,
  remove: deleteOffre,
} = createCrudController(OffreStage, {
  entityName: "Offre de stage",

  fields: [
    "titre",
    "description",
    "specialite",
    "duree",
    "lieu",
    "datePublication",
    "statut",
    "entreprise",
    "campagne",
    "filiere",
    "tuteur",
  ],

  populate: ["entreprise", "campagne", "filiere", "tuteur"],
});

export { getOffres, getOffreById, createOffre, updateOffre, deleteOffre };
