const mongoose = require("mongoose");
const sujetPFESchema = require("../schemas/sujetPFESchema");

module.exports = mongoose.model("SujetPFE", sujetPFESchema);