const mongoose = require("mongoose");

const evaluationSchema = new mongoose.Schema({
    note: { type: Number, min: 0, max: 20 },
    appreciation: { type: String },
    dateEvaluation: { type: Date, default: Date.now },
    rapport: { type: mongoose.Schema.Types.ObjectId, ref: "Rapport" },
    soutenance: { type: mongoose.Schema.Types.ObjectId, ref: "Soutenance" },
    evaluateur: { type: mongoose.Schema.Types.ObjectId, ref: "Utilisateur" }
}, { timestamps: true });

module.exports = evaluationSchema;