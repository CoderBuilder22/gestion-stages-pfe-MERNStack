const mongoose = require("mongoose");
const documentSchema = require("../schemas/documentSchema");

module.exports = mongoose.model("Document", documentSchema);