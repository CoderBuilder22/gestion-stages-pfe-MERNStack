import mongoose from "mongoose";
import dossierStageSchema from "../schemas/dossierStageSchema.js";

const DossierStage = mongoose.model("DossierStage", dossierStageSchema);

export default DossierStage;