import mongoose from "mongoose";
import rapportSchema from "../schemas/rapportSchema.js";

const Rapport = mongoose.model("Rapport", rapportSchema);

export default Rapport;