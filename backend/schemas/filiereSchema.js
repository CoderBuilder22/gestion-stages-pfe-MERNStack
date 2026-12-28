import mongoose from "mongoose";

const filiereSchema = new mongoose.Schema({
    nom: { type: String, required: true },
    description: { type: String }
}, { timestamps: true });

export default filiereSchema;