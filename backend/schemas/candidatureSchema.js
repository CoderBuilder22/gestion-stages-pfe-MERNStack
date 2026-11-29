const mongoose = require("mongoose");

const candidatureSchema = new mongoose.Schema({
    dateCandidature: { type: Date, default: Date.now },
    statut: {
        type: String,
        enum: ["En attente", "Acceptee", "Refusee"],
        default: "En attente"
    },
    decision: { type: String },
    etudiant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Utilisateur",
        required: true
    },
    offreStage: { type: mongoose.Schema.Types.ObjectId, ref: "OffreStage" },
    sujetPFE: { type: mongoose.Schema.Types.ObjectId, ref: "SujetPFE" }
}, { timestamps: true });

module.exports = candidatureSchema;