import Campagne from "../models/Campagne.js";
import createCrudController from "../utils/crudFactory.js";

const {
  getAll: getCampagnes,
  getById: getCampagneById,
  create: createCampagne,
  update: updateCampagne,
  remove: deleteCampagne,
} = createCrudController(Campagne, {
  entityName: "Campagne",

  fields: ["nom", "dateDebut", "dateFin", "statut", "entreprise", "filiere"],

  populate: ["entreprise", "filiere"],
});

export {
  getCampagnes,
  getCampagneById,
  createCampagne,
  updateCampagne,
  deleteCampagne,
};
