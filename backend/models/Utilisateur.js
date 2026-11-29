const mongoose = require("mongoose");
const utilisateurSchema = require("../schemas/utilisateurSchema");

const Utilisateur = mongoose.model("Utilisateur", utilisateurSchema);

const Etudiant = Utilisateur.discriminator(
  "Etudiant",
  new mongoose.Schema({
    numeroInscription: { type: String, required: true, unique: true },
    specialite: String,
    niveau: String,

    filiere: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Filiere",
      required: true,
    },
  }),
);

// Utilisateur.discriminator create different types of users that share the same MongoDB collection.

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

module.exports = {
  Utilisateur,
  Etudiant,
  Enseignant,
  Tuteur,
  Administrateur,
};
// "Etudiant", "Enseignant", "Tuteur", "Jury", "Responsable"
