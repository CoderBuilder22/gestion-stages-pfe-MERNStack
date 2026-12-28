import mongoose from "mongoose";
import candidatureSchema from "../schemas/candidatureSchema.js";

const Candidature = mongoose.model("Candidature", candidatureSchema);

export default Candidature;