const mongoose = require("mongoose");

const dossierStageSchema = new mongoose.Schema({
    dateCreation: { type: Date, default: Date.now },
    statut: {
        type: String,
        enum: ["En cours", "Valide", "Refuse"],
        default: "En cours"
    },
    remarques: { type: String },
    candidature: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Candidature",
        required: true,
        unique: true
    },
    etudiant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Utilisateur",
        required: true
    }
}, { timestamps: true });

module.exports = dossierStageSchema;