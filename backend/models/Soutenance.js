const mongoose = require("mongoose");
const soutenanceSchema = require("../schemas/soutenanceSchema");

module.exports = mongoose.model("Soutenance", soutenanceSchema);