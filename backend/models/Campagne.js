import mongoose from "mongoose";
import campagneSchema from "../schemas/campagneSchema.js";

const Campagne = mongoose.model("Campagne", campagneSchema);

export default Campagne;