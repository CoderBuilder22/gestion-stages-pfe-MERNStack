const mongoose = require("mongoose");
const jurySchema = require("../schemas/jurySchema");

module.exports = mongoose.model("Jury", jurySchema);