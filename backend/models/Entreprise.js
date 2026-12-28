import mongoose from "mongoose";
import entrepriseSchema from "../schemas/entrepriseSchema.js";

const Entreprise = mongoose.model("Entreprise", entrepriseSchema);

export default Entreprise;