const mongoose = require("mongoose");

const entrepriseSchema = new mongoose.Schema({
    nom: { type: String, required: true },
    adresse: { type: String, required: true },
    secteur: { type: String },
    email: { type: String, required: true, unique: true }
}, { timestamps: true });

module.exports = entrepriseSchema;