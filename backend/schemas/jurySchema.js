import mongoose from "mongoose";

const jurySchema = new mongoose.Schema({
    membres: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Utilisateur"
    }],
    soutenance: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Soutenance",
        required: true
    },
    evaluations: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Evaluation"
    }]
}, { timestamps: true });

export default jurySchema;