import SujetPFE from "../models/SujetPFE.js";
import createCrudController from "../utils/crudFactory.js";
import mongoose from "mongoose";
import { Enseignant } from "../models/Utilisateur.js";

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

// GET SUBJECTS OF AN ENSEIGNANT
const getSujetsEnseignant = async (req, res) => {
  try {
    const { enseignantId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(enseignantId)) {
      return res.status(400).json({
        success: false,
        message: "Identifiant enseignant invalide.",
      });
    }

    const enseignant = await Enseignant.findById(enseignantId);

    if (!enseignant) {
      return res.status(404).json({
        success: false,
        message: "Enseignant introuvable.",
      });
    }

    const sujets = await SujetPFE.find({
      enseignant: enseignantId,
    })
      .populate("entreprise", "nom")
      .populate("campagne", "nom")
      .populate("filiere", "nom")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: sujets.length,
      data: sujets,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des sujets PFE.",
      error: error.message,
    });
  }
};

export { getSujets, getSujetById, createSujet, updateSujet, deleteSujet , getSujetsEnseignant };
