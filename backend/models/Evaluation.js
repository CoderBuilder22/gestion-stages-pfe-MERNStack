import mongoose from "mongoose";
import evaluationSchema from "../schemas/evaluationSchema.js";

const Evaluation = mongoose.model("Evaluation", evaluationSchema);

export default Evaluation;