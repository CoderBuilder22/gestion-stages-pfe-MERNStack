import mongoose from "mongoose";

const evaluationSchema = new mongoose.Schema(
  {
    note: {
      type: Number,
      required: true,
      min: 0,
      max: 20,
    },

    appreciation: {
      type: String,
      default: "",
    },

    dateEvaluation: {
      type: Date,
      default: Date.now,
    },

    soutenance: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Soutenance",
      required: true,
    },

    evaluateur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Utilisateur",
      required: true,
    },
  },
  { timestamps: true },
);

evaluationSchema.index({ soutenance: 1, evaluateur: 1 }, { unique: true });

export default evaluationSchema;
