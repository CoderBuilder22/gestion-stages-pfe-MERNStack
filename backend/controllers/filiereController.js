import Filiere from "../models/Filiere.js";
import createCrudController from "../utils/crudFactory.js";

const {
  getAll: getFilieres,
  getById: getFiliereById,
  create: createFiliere,
  update: updateFiliere,
  remove: deleteFiliere,
} = createCrudController(Filiere, {
  entityName: "Filière",

  fields: ["nom", "description"],
});

export {
  getFilieres,
  getFiliereById,
  createFiliere,
  updateFiliere,
  deleteFiliere,
};
