import mongoose from "mongoose";
import documentSchema from "../schemas/documentSchema.js";

const Document = mongoose.model("Document", documentSchema);

export default Document;