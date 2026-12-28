import mongoose from "mongoose";
import roleSchema from "../schemas/roleSchema.js";

const Role = mongoose.model("Role", roleSchema);

export default Role;