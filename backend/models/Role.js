const mongoose = require("mongoose");
const roleSchema = require("../schemas/roleSchema");

module.exports = mongoose.model("Role", roleSchema);