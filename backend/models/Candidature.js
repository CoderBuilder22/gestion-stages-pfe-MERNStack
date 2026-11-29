const mongoose = require("mongoose");
const candidatureSchema = require("../schemas/candidatureSchema");

module.exports = mongoose.model("Candidature", candidatureSchema);