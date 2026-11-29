const mongoose = require("mongoose");
const rapportSchema = require("../schemas/rapportSchema");

module.exports = mongoose.model("Rapport", rapportSchema);