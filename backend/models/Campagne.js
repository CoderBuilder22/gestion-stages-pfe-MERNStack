const mongoose = require("mongoose");
const campagneSchema = require("../schemas/campagneSchema");

module.exports = mongoose.model("Campagne", campagneSchema);