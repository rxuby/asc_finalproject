const dialogflow = require("@google-cloud/dialogflow");
const fs = require("fs");
const path = require("path");
const EntityType = require("../models/EntityType");
const HistoryLog = require("../models/HistoryLog");
const Intent = require("../models/Intent");

const CREDENTIALS = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "../credentials.json"))
);
const projectId = CREDENTIALS.project_id;
const entityTypesClient = new dialogflow.EntityTypesClient({
  credentials: CREDENTIALS,
});
const intentsClient = new dialogflow.IntentsClient({
  credentials: CREDENTIALS,
});

const logHistory = async (
  action,
  displayName,
  updatedBy,
  entityType = null
) => {
  try {
    const details = entityType
      ? `Entity ${displayName} updated by ${updatedBy}`
      : `Intent ${displayName} updated by ${updatedBy}`;
    const newLog = new HistoryLog({ action, username: updatedBy, details });
    await newLog.save();
  } catch (error) {
    console.error("Error saving history log:", error);
  }
};

const saveIntentsToDB = async (req, res) => {
  try {
    const parent = `projects/${projectId}/agent`;
    const [intents] = await intentsClient.listIntents({ parent });

    const formattedIntents = intents.map((intent) => ({
      displayName: intent.displayName,
      trainingPhrases: intent.trainingPhrases.map((phrase) =>
        phrase.parts.map((part) => part.text).join(" ")
      ),
      responses: intent.messages
        ? intent.messages
            .map((message) => (message.text ? message.text.text.join(" ") : ""))
            .join(" ")
        : "",
      category: intent.category || "Uncategorized",
    }));

    await Intent.deleteMany({});
    await Intent.insertMany(formattedIntents);

    res.json({ message: "Intents saved to MongoDB successfully" });
  } catch (error) {
    console.error("Error fetching or saving intents:", error.message);
    res
      .status(500)
      .json({ error: `Error fetching or saving intents: ${error.message}` });
  }
};

const getEntityTypesFromDialogflow = async (req, res) => {
  try {
    const [entityTypes] = await entityTypesClient.listEntityTypes({
      parent: `projects/${projectId}/agent`,
    });

    const formattedEntityTypes = entityTypes.map((entityType) => ({
      id: entityType.name.split("/").pop(),
      displayName: entityType.displayName,
      entities: entityType.entities
        ? entityType.entities.map((entity) => ({
            value: entity.value,
            synonyms: entity.synonyms,
          }))
        : [],
    }));

    await EntityType.deleteMany({});
    await EntityType.insertMany(formattedEntityTypes);

    res.send(formattedEntityTypes);
  } catch (error) {
    console.error(
      "Error fetching and saving entity types from Dialogflow:",
      error.message
    );
    res
      .status(500)
      .send(
        `Error fetching and saving entity types from Dialogflow: ${error.message}`
      );
  }
};

module.exports = {
  logHistory,
  saveIntentsToDB,
  getEntityTypesFromDialogflow,
};
