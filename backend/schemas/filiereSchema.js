const mongoose = require("mongoose");

const filiereSchema = new mongoose.Schema({
    nom: { type: String, required: true },
    description: { type: String }
}, { timestamps: true });

module.exports = filiereSchema;