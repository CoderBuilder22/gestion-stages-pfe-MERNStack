import mongoose from "mongoose";

const demandeEncadrementSchema = new mongoose.Schema(
  {
    etudiant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Etudiant",
      required: true,
    },

    enseignant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Enseignant",
      required: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    statut: {
      type: String,
      enum: ["En attente", "Acceptée", "Refusée"],
      default: "En attente",
    },
  },
  {
    timestamps: true,
  },
);

const DemandeEncadrement = mongoose.model(
  "DemandeEncadrement",
  demandeEncadrementSchema,
);

export default DemandeEncadrement;
