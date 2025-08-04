const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  intents: [{ type: mongoose.Schema.Types.ObjectId, ref: "Intent" }],
});

module.exports = mongoose.model("Category", categorySchema);
