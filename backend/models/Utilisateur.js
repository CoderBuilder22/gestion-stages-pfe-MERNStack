import mongoose from "mongoose";
import utilisateurSchema from "../schemas/utilisateurSchema.js";

const Utilisateur = mongoose.model("Utilisateur", utilisateurSchema);

const Etudiant = Utilisateur.discriminator(
  "Etudiant",
  new mongoose.Schema({
    numeroInscription: {
      type: String,
      required: true,
      unique: true,
    },
    specialite: String,
    niveau: String,
    filiere: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Filiere",
      required: true,
    },

    // Moyenne finale des évaluations du jury
    note: {
      type: Number,
      min: 0,
      max: 20,
      default: null,
    },
  }),
);

const Enseignant = Utilisateur.discriminator(
  "Enseignant",
  new mongoose.Schema({
    grade: String,
  }),
);

const Tuteur = Utilisateur.discriminator(
  "Tuteur",
  new mongoose.Schema({
    poste: String,
  }),
);

const Administrateur = Utilisateur.discriminator(
  "Administrateur",
  new mongoose.Schema({}),
);

export { Utilisateur, Etudiant, Enseignant, Tuteur, Administrateur };
