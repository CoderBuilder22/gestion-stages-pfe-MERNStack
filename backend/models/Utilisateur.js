const mongoose = require("mongoose");
const utilisateurSchema = require("../schemas/utilisateurSchema");

const Utilisateur = mongoose.model("Utilisateur", utilisateurSchema);

const Etudiant = Utilisateur.discriminator(
    "Etudiant",
    new mongoose.Schema({
        numeroInscription: { type: String, required: true, unique: true },
        specialite: String,
        niveau: String
    })
);

const Enseignant = Utilisateur.discriminator(
    "Enseignant",
    new mongoose.Schema({
        grade: String
    })
);

const Tuteur = Utilisateur.discriminator(
    "Tuteur",
    new mongoose.Schema({
        poste: String
    })
);

const Responsable = Utilisateur.discriminator(
    "Responsable",
    new mongoose.Schema({})
);

module.exports = {
    Utilisateur,
    Etudiant,
    Enseignant,
    Tuteur,
    Responsable
};
// "Etudiant", "Enseignant", "Tuteur", "Jury", "Responsable"