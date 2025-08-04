// models/Officer.js
const mongoose = require("mongoose");

const officerSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "officer"], default: "officer" },
});

module.exports = mongoose.model("Officer", officerSchema);
