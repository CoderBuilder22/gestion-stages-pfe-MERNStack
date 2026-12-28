import mongoose from "mongoose";
import soutenanceSchema from "../schemas/soutenanceSchema.js";

const Soutenance = mongoose.model("Soutenance", soutenanceSchema);

export default Soutenance;