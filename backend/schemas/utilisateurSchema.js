const mongoose = require("mongoose");

const utilisateurSchema = new mongoose.Schema({
    nom: { type: String, required: true },
    prenom: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    motDePasse: { type: String, required: true },
    telephone: { type: String },
    actif: { type: Boolean, default: true },

    role: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Role",
        required: true
    },
    entreprise: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Entreprise"
    }
}, {
    timestamps: true,
    discriminatorKey: "type" // hértiage
});

module.exports = utilisateurSchema;