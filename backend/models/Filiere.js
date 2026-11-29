const mongoose = require("mongoose");
const filiereSchema = require("../schemas/filiereSchema");

module.exports = mongoose.model("Filiere", filiereSchema);