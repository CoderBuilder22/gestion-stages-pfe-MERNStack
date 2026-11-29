const mongoose = require("mongoose");
const offreStageSchema = require("../schemas/offreStageSchema");

module.exports = mongoose.model("OffreStage", offreStageSchema);