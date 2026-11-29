const mongoose = require("mongoose");
const entrepriseSchema = require("../schemas/entrepriseSchema");

module.exports = mongoose.model("Entreprise", entrepriseSchema);