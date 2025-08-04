const { projectId, intentsClient } = require("../config/dialogflowClient");
const Intent = require("../models/Intent");
const mongoose = require("mongoose");
const logHistory = require("./dialogflowController").logHistory;

const jwt = require("jsonwebtoken");

const check_username = (token) => {
  console.log("Token:", token);
};

const getAllIntents = async (req, res) => {
  try {
    const request = {
      parent: `projects/${projectId}/agent`,
      intentView: "INTENT_VIEW_FULL",
    };

    const [intents] = await intentsClient.listIntents(request);

    if (!intents || intents.length === 0) {
      return res.status(404).json({ message: "No intents found" });
    }

    const mongoIntents = await Intent.find().select(
      "_id dialogflowId displayName source"
    );

    const formattedIntents = await Promise.all(
      intents.map(async (intent) => {
        const dialogflowId = intent.name.split("/").pop();
        let mongoIntent = mongoIntents.find(
          (m) => m.dialogflowId === dialogflowId
        );

        if (!mongoIntent) {
          const localIntent = mongoIntents.find(
            (m) => m.displayName === intent.displayName && m.source === "local"
          );
          if (localIntent) {
            localIntent.trainingPhrases = intent.trainingPhrases;
            localIntent.responses = intent.responses;
            localIntent.entitytypes = intent.entitytypes;
            localIntent.source = "dialogflow";
            await localIntent.save();
            mongoIntent = localIntent;
          } else {
            const newIntent = new Intent({
              _id: new mongoose.Types.ObjectId(),
              dialogflowId: dialogflowId,
              displayName: intent.displayName,
              trainingPhrases: intent.trainingPhrases.map((phrase) => ({
                type: phrase.type || "EXAMPLE",
                parts: phrase.parts.map((part) => ({
                  text: part.text,
                  entityType: part.entityType || null,
                  alias: part.alias || null,
                  userDefined: part.userDefined || false,
                })),
              })),
              responses:
                (intent.messages || []).map((message) =>
                  message.text ? message.text.text.join(" ") : ""
                ) || [],
              entitytypes: (intent.parameters || []).map((param) => ({
                value: param.entityTypeDisplayName || "unknown",
                synonyms: param.displayName ? [param.displayName] : [],
              })),
              source: "dialogflow",
            });
            await newIntent.save();
            mongoIntent = newIntent;
          }
        }

        return {
          _id: mongoIntent._id.toString(),
          dialogflowId: dialogflowId,
          displayName: intent.displayName,
          trainingPhrases: intent.trainingPhrases.map((phrase) => ({
            type: phrase.type || "EXAMPLE",
            parts: phrase.parts.map((part) => ({
              text: part.text,
              entityType: part.entityType || null,
              alias: part.alias || null,
              userDefined: part.userDefined || false,
            })),
          })),
          responses:
            (intent.messages || []).map((message) =>
              message.text ? message.text.text.join(" ") : ""
            ) || [],
          entitytypes: (intent.parameters || []).map((param) => ({
            value: param.entityTypeDisplayName || "unknown",
            synonyms: param.displayName ? [param.displayName] : [],
          })),
          source: "dialogflow",
        };
      })
    );

    res.json(formattedIntents);
  } catch (error) {
    console.error("Error fetching intents:", error.message);
    res
      .status(500)
      .json({
        message: "Server error while fetching intents",
        error: error.message,
      });
  }
};
const getIntentById = async (req, res) => {
  let intentId = req.params.id;

  try {
    console.log("Fetching Intent with ID:", intentId);

    let intent = await Intent.findById(intentId).lean();

    if (mongoose.Types.ObjectId.isValid(intentId)) {
      intent = await Intent.findById(intentId);
    } else {
      intent = await Intent.findOne({ dialogflowId: intentId });
    }

    if (!intent) {
      return res.status(404).json({ message: "Intent not found in MongoDB" });
    }

    if (intent.dialogflowId === intentId) {
      const request = {
        name: `projects/${projectId}/agent/intents/${intentId}`,
        intentView: "INTENT_VIEW_FULL",
      };

      const [dialogflowIntent] = await intentsClient.getIntent(request);
      if (!dialogflowIntent) {
        return res
          .status(404)
          .json({ message: "Intent not found in Dialogflow" });
      }

      return res.json({
        dialogflowId: dialogflowIntent.name?.split("/").pop() || null,
        displayName: dialogflowIntent.displayName || "",
        trainingPhrases:
          dialogflowIntent.trainingPhrases?.map(
            (phrase) => phrase.parts?.map((part) => part.text).join(" ") || ""
          ) || [],

        responses:
          dialogflowIntent.messages?.map(
            (message) => message.text?.text?.join(" ") || ""
          ) || [],
        entitytypes:
          dialogflowIntent.parameters?.map((param) => ({
            value: param.entityTypeDisplayName || "unknown",
            synonyms: param.displayName ? [param.displayName] : [],
          })) || [],
        source: "dialogflow",
      });
    }

    res.json(intent);
  } catch (error) {
    console.error("Error fetching intent by ID:", error.message);
    res
      .status(500)
      .json({
        message: "Server error while fetching intent",
        error: error.message,
      });
  }
};

const updateIntent = async (req, res) => {
  let intentId = req.params.id;
  console.log("Updating intent with ID:", intentId);

  try {
    console.log("Received Intent Update Request:", req.params.id);
    console.log("Request Body:", req.body);

    if (!intentId) {
      return res.status(400).json({ message: "Missing Intent ID" });
    }

    let existingIntent = await Intent.findOne({
      $or: [{ _id: intentId }, { dialogflowId: intentId }],
    });

    if (!existingIntent) {
      return res.status(404).json({ message: "Intent not found in MongoDB" });
    }
    console.log("Found Intent in MongoDB:", existingIntent);

    const formattedTrainingPhrases =
      req.body.trainingPhrases
        ?.map((phrase) => {
          if (typeof phrase === "string") {
            return {
              type: "EXAMPLE",
              parts: [{ text: phrase }],
            };
          } else if (typeof phrase === "object" && phrase.parts) {
            return {
              type: "EXAMPLE",
              parts: phrase.parts.map((part) => ({
                text: part.text || "",
              })),
            };
          } else {
            return null;
          }
        })
        .filter(Boolean) || [];

    console.log("Reached this point 2");
    console.log(
      "Formatted Training Phrases (Backend):",
      formattedTrainingPhrases
    );

    const formattedResponses =
      req.body.responses?.map((response) => ({
        text: { text: [response] },
      })) || [];

    console.log("Entity Types Data:", req.body.entitytypes);

    const formattedEntitytypes =
      req.body.entitytypes?.map((entity) => {
        const parameterName = entity.value.startsWith("@")
          ? entity.value
          : `@${entity.value.substring(0, 30)}`;
        const cleanedParameterName = parameterName.replace("$", "");

        return {
          entityTypeDisplayName: cleanedParameterName,
          displayName:
            entity.synonyms?.[0] || cleanedParameterName.replace("@", ""),
          mandatory: false,
          value: `$${cleanedParameterName.replace("@", "")}`,
        };
      }) || [];

    const updatedIntent = await Intent.findByIdAndUpdate(
      existingIntent._id,
      {
        displayName: req.body.displayName,
        entitytypes: formattedEntitytypes,
        trainingPhrases: formattedTrainingPhrases,
        responses: req.body.responses,
      },
      { new: true }
    );

    console.log("Updated MongoDB Intent:", updatedIntent);

    if (existingIntent.dialogflowId) {
      const request = {
        intent: {
          name: `projects/${projectId}/agent/intents/${existingIntent.dialogflowId}`,
          displayName: req.body.displayName,
          trainingPhrases: formattedTrainingPhrases,
          messages: formattedResponses,
          parameters: formattedEntitytypes,
        },
        updateMask: {
          paths: ["display_name", "training_phrases", "messages", "parameters"],
        },
      };

      console.log("Dialogflow Request:", request);
      const [response] = await intentsClient.updateIntent(request);
      console.log("Dialogflow Intent Updated:", response);
    }

    const updatedBy = req.body.username || "Admin";
    await logHistory("Updated Intent", updatedIntent.displayName, updatedBy);

    res.json(updatedIntent);
  } catch (error) {
    console.error("Error updating intent:", error);
    res
      .status(500)
      .json({
        message: "Server error while updating intent",
        error: error.message,
      });
  }
};

const syncIntentsFromDialogflow = async (req, res) => {
  try {
    const parent = `projects/${projectId}/agent`;
    const request = { parent, intentView: "INTENT_VIEW_FULL" };
    const [intents] = await intentsClient.listIntents(request);

    console.log("Fetching intents from Dialogflow...");
    console.log("Total intents found:", intents.length);

    const mongoIntents = await Intent.find().select(
      "_id dialogflowId displayName source"
    );

    const dialogflowIds = intents.map((intent) => intent.name.split("/").pop());
    await Intent.deleteMany({
      dialogflowId: { $nin: dialogflowIds },
      source: "dialogflow",
    });

    const formattedIntents = intents.map((intent) => ({
      dialogflowId: intent.name.split("/").pop(),
      displayName: intent.displayName,
      trainingPhrases: intent.trainingPhrases
        ? intent.trainingPhrases.map((phrase) => ({
            type: phrase.type || "EXAMPLE",
            parts: phrase.parts.map((part) => ({
              text: part.text,
              entityType: part.entityType || null,
              alias: part.alias || null,
              userDefined: part.userDefined || false,
            })),
          }))
        : [],
      responses:
        intent.messages?.map(
          (message) => message.text?.text?.join(" ") || ""
        ) || [],
      source: "dialogflow",
      entitytypes: intent.parameters
        ? intent.parameters.map((param) => ({
            value: param.entityTypeDisplayName || "unknown",
            synonyms: param.displayName ? [param.displayName] : [],
          }))
        : [],
    }));

    await Promise.all(
      formattedIntents.map(async (intent) => {
        const existingIntent = await Intent.findOne({
          displayName: intent.displayName,
          source: "local",
        });
        if (existingIntent) {
          existingIntent.trainingPhrases = intent.trainingPhrases;
          existingIntent.responses = intent.responses;
          existingIntent.entitytypes = intent.entitytypes;
          existingIntent.source = "dialogflow";
          await existingIntent.save();
        } else {
          await Intent.findOneAndUpdate(
            { dialogflowId: intent.dialogflowId },
            intent,
            { upsert: true, new: true }
          );
        }
      })
    );

    console.log("Synced", formattedIntents.length, "intents from Dialogflow.");

    if (res && !res.headersSent) {
      return res.json({
        message: `Synced ${formattedIntents.length} intents from Dialogflow to MongoDB.`,
      });
    }
  } catch (error) {
    console.error("Error syncing intents from Dialogflow:", error);
    res
      .status(500)
      .json({
        message: "Error syncing intents from Dialogflow.",
        error: error.message,
      });

    if (res && !res.headersSent) {
      return res
        .status(500)
        .json({
          message: "Error syncing intents from Dialogflow.",
          error: error.message,
        });
    }
  }
};

const createIntent = async (req, res) => {
  try {
    const { displayName, trainingPhrases, responses, entitytypes } = req.body;

    if (!displayName || !trainingPhrases || !responses) {
      return res.status(400).json({ message: "Required fields are missing." });
    }

    const formattedEntitytypes =
      entitytypes?.map((entity) => ({
        entityTypeDisplayName: entity.value.startsWith("@")
          ? entity.value
          : `@${entity.value}`,
        displayName: entity.synonyms.join(","),
      })) || [];
    const request = {
      parent: `projects/${projectId}/agent`,
      intent: {
        displayName: req.body.displayName,
        trainingPhrases: req.body.trainingPhrases.map((phrase) => ({
          type: "EXAMPLE",
          parts: [{ text: phrase }],
        })),
        messages: req.body.responses.map((response) => ({
          text: { text: [response] },
        })),
        parameters: formattedEntitytypes,
      },
    };

    const [dialogflowResponse] = await intentsClient.createIntent(request);
    const dialogflowIntentId = dialogflowResponse.name.split("/").pop();
    console.log("Created in Dialogflow:", dialogflowIntentId);

    const newIntent = new Intent({
      _id: new mongoose.Types.ObjectId(),
      displayName,
      trainingPhrases: req.body.trainingPhrases.map((phrase) => ({
        type: "EXAMPLE",
        parts: [{ text: phrase }],
      })),
      responses,
      entitytypes: entitytypes.map((ent) => ({
        value: ent.value.startsWith("@") ? ent.value : `@${ent.value}`,
        synonyms: Array.isArray(ent.synonyms) ? ent.synonyms : [ent.synonyms],
      })),
      dialogflowId: dialogflowIntentId,
      source: "dialogflow",
    });

    const savedIntent = await newIntent.save();
    const updatedBy = req.body.username || "Admin";
    await logHistory("Created Intent", savedIntent.displayName, updatedBy);

    console.log("Intent saved in MongoDB:", savedIntent);
    res
      .status(201)
      .json({ message: "Intent created successfully.", intent: newIntent });

    setTimeout(async () => {
      try {
        await syncIntentsFromDialogflow(null, null);
      } catch (syncError) {
        console.error(
          "Error syncing intents after creation:",
          syncError.message
        );
      }
    }, 1000);
  } catch (error) {
    console.error("Error creating intent:", error);
    res
      .status(500)
      .json({
        message: "Server error while creating intent",
        error: error.message,
      });
  }
};

const deleteIntent = async (req, res) => {
  const intentId = req.params.id;

  console.log("Updating intent with ID:", intentId);

  try {
    const intent = await Intent.findOne({
      $or: [{ _id: intentId }, { dialogflowId: intentId }],
    });

    if (!intent) {
      return res.status(404).json({ message: "Intent not found in MongoDB" });
    }

    console.log(`Found Intent: ${intent.displayName}`);

    if (intent.dialogflowId) {
      const intentPath = `projects/${projectId}/agent/intents/${intent.dialogflowId}`;
      await intentsClient.deleteIntent({ name: intentPath });
      console.log("Deleted from Dialogflow:", intent.dialogflowId);
    }

    await Intent.findByIdAndDelete(intent._id);
    const updatedBy = req.body.username || "Admin";
    await logHistory("Deleted Intent", intent.displayName, updatedBy);

    res.status(200).json({ message: "Intent deleted successfully" });
  } catch (error) {
    console.error("Error deleting intent:", error.message);
    res
      .status(500)
      .json({
        message: "Server error while deleting intent",
        error: error.message,
      });
  }
};

module.exports = {
  getAllIntents,
  getIntentById,
  updateIntent,
  createIntent,
  syncIntentsFromDialogflow,
  deleteIntent,
};
