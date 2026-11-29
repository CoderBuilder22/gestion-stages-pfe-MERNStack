const mongoose = require("mongoose");

const campagneSchema = new mongoose.Schema({
    nom: { type: String, required: true },
    dateDebut: { type: Date, required: true },
    dateFin: { type: Date, required: true },
    statut: {
        type: String,
        enum: ["Planifiee", "En cours", "Terminee"],
        default: "Planifiee"
    },
    entreprise: { type: mongoose.Schema.Types.ObjectId, ref: "Entreprise" },
    filiere: { type: mongoose.Schema.Types.ObjectId, ref: "Filiere" }
}, { timestamps: true });

module.exports = campagneSchema;