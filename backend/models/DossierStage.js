const mongoose = require("mongoose");
const dossierStageSchema = require("../schemas/dossierStageSchema");

module.exports = mongoose.model("DossierStage", dossierStageSchema);