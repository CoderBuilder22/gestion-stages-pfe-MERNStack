const mongoose = require("mongoose");

const offreStageSchema = new mongoose.Schema({
    titre: { type: String, required: true },
    description: { type: String },
    specialite: { type: String },
    duree: { type: String },
    lieu: { type: String },
    datePublication: { type: Date, default: Date.now },
    statut: {
        type: String,
        enum: ["Brouillon", "Publiee", "Fermee"],
        default: "Brouillon"
    },
    entreprise: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Entreprise",
        required: true
    },
    campagne: { type: mongoose.Schema.Types.ObjectId, ref: "Campagne" },
    filiere: { type: mongoose.Schema.Types.ObjectId, ref: "Filiere" },
    tuteur: { type: mongoose.Schema.Types.ObjectId, ref: "Utilisateur" }
}, { timestamps: true });

module.exports = offreStageSchema;