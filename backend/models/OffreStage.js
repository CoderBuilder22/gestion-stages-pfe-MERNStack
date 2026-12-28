import mongoose from "mongoose";
import offreStageSchema from "../schemas/offreStageSchema.js";

const OffreStage = mongoose.model("OffreStage", offreStageSchema);

export default OffreStage;