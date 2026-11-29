const mongoose = require("mongoose");

const rapportSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true },
    version: { type: String, default: "1.0" },
    dateDepot: { type: Date, default: Date.now },
    cheminFichier: { type: String, required: true },
    statut: {
      type: String,
      enum: ["En attente", "A corriger", "Valide"],
      default: "En attente",
    },
    dossierStage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DossierStage",
      required: true,
    },
  },
  { timestamps: true },
);

module.exports = rapportSchema;
