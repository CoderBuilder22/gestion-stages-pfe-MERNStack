import mongoose from "mongoose";
import filiereSchema from "../schemas/filiereSchema.js";

const Filiere = mongoose.model("Filiere", filiereSchema);

export default Filiere;