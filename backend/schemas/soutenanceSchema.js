const mongoose = require("mongoose");

const soutenanceSchema = new mongoose.Schema({
    date: { type: Date, required: true },
    heure: { type: String, required: true },
    salle: { type: String, required: true },
    statut: {
        type: String,
        enum: ["Planifiee", "Effectuee", "Annulee"],
        default: "Planifiee"
    },
    dossierStage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "DossierStage",
        required: true
    }
}, { timestamps: true });

module.exports = soutenanceSchema;