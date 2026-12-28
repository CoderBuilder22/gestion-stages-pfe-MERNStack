import mongoose from "mongoose";
import sujetPFESchema from "../schemas/sujetPFESchema.js";

const SujetPFE = mongoose.model("SujetPFE", sujetPFESchema);

export default SujetPFE;