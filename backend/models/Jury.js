import mongoose from "mongoose";
import jurySchema from "../schemas/jurySchema.js";

const Jury = mongoose.model("Jury", jurySchema);

export default Jury;