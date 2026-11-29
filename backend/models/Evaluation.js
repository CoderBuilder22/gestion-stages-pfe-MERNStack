const mongoose = require("mongoose");
const evaluationSchema = require("../schemas/evaluationSchema");

module.exports = mongoose.model("Evaluation", evaluationSchema);