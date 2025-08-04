const mongoose = require("mongoose");

const HistoryLogSchema = new mongoose.Schema({
  action: { type: String, required: true },
  username: { type: String, required: true },
  details: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model("HistoryLog", HistoryLogSchema);
