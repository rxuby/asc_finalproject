const mongoose = require("mongoose");

const IntentSchema = new mongoose.Schema(
  {
    _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
    displayName: { type: String, required: true },
    entitytypes: [
      {
        value: { type: String, required: true },
        synonyms: { type: [String], required: true },
      },
    ],
    trainingPhrases: [
      {
        type: { type: String, default: "EXAMPLE" },
        parts: [
          {
            text: { type: String, required: true },
            entityType: { type: String, default: null },
            alias: { type: String, default: null },
            userDefined: { type: Boolean, default: false },
          },
        ],
      },
    ],
    responses: [{ type: String }],
    source: { type: String, enum: ["local", "dialogflow"], default: "local" },
    dialogflowId: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Intent", IntentSchema);
