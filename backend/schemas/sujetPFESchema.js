const mongoose = require("mongoose");

const sujetPFESchema = new mongoose.Schema({
    titre: { type: String, required: true },
    description: { type: String },
    competences: [{ type: String }],
    statut: {
        type: String,
        enum: ["Disponible", "Propose", "Attribue", "Archive"],
        default: "Disponible"
    },
    entreprise: { type: mongoose.Schema.Types.ObjectId, ref: "Entreprise" },
    campagne: { type: mongoose.Schema.Types.ObjectId, ref: "Campagne" },
    filiere: { type: mongoose.Schema.Types.ObjectId, ref: "Filiere" },
    enseignant: { type: mongoose.Schema.Types.ObjectId, ref: "Utilisateur" }
}, { timestamps: true });

module.exports = sujetPFESchema;