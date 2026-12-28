import mongoose from "mongoose";

const roleSchema = new mongoose.Schema({
    nom: {
        type: String,
        required: true,
        unique: true,
        enum: ["Etudiant", "Enseignant", "Tuteur", "Jury", "Administrateur"]
    }
}, { timestamps: true });

export default roleSchema;