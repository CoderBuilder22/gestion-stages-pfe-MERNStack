import mongoose from "mongoose";

const soutenanceSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
    },

    heure: {
      type: String,
      required: true,
    },

    salle: {
      type: String,
      required: true,
    },

    statut: {
      type: String,
      enum: ["Planifiee", "Effectuee", "Annulee"],
      default: "Planifiee",
    },

    dossierStage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DossierStage",
      required: true,
    },

    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Utilisateur",
      },
    ],
  },
  { timestamps: true },
);

export default soutenanceSchema;
