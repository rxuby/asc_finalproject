const mongoose = require("mongoose");

const entityTypeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    displayName: { type: String, required: true },
    kind: { type: String },
    entities: [
      {
        value: { type: String, required: true },
        synonyms: { type: [String], required: true },
      },
    ],
  },
  { timestamps: true }
);

const EntityType = mongoose.model("EntityType", entityTypeSchema);
module.exports = EntityType;
