const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema({
    nom: { type: String, required: true },
    type: { type: String, required: true },
    cheminFichier: { type: String, required: true },
    dateDepot: { type: Date, default: Date.now },
    statut: {
        type: String,
        enum: ["En attente", "Valide", "Refuse"],
        default: "En attente"
    },
    dossierStage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "DossierStage",
        required: true
    }
}, { timestamps: true });

module.exports = documentSchema;