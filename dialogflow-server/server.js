const express = require("express");
const router = express.Router();
require("dotenv").config();
const bodyParser = require("body-parser");
const { v4: uuidv4 } = require("uuid");
const sessionId = uuidv4();
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const {
  projectId,
  sessionClient,
  intentsClient,
  entityTypesClient,
} = require("./config/dialogflowClient");
const mongoose = require("mongoose");
const HistoryLog = require("./models/HistoryLog");
const categoryRoutes = require("./routes/categoryRoutes");
const authRoutes = require("./routes/authRoutes");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Intent = require("./models/Intent");
const EntityType = require("./models/EntityType");
const officersRouter = require("./routes/officers");
const { getIntentById } = require("./controllers/intentController");
const entityController = require("./controllers/entityController");
const Category = require("./models/category");
const intentRoutes = require("./routes/intentRoutes");
const entityRoutes = require("./routes/entityRoutes");
const authMiddleware = require("./middleware/authMiddleware");
const usersRoute = require("./routes/usersRoutes");
const requestRoutes = require("./routes/requestRoutes");
const registrationRoutes = require("./routes/registrationRoutes");

const app = express();
const port = process.env.PORT || 5002;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

//Connect to MongoDB
mongoose
  .connect("mongo_url", {})
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Middleware
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// Routes
app.get("/", (req, res) => {
  res.send("Hello World!");
});
app.get("/api/", (req, res) => {
  res.json({ message: "Welcome to the API" });
});
app.use("/api", authRoutes);

app.use("/api/users", usersRoute);
app.use("/api/requests", registrationRoutes);
app.use("/api", requestRoutes);

// Function for logging history
const logHistory = async (action, intentId, updatedBy) => {
  try {
    const newLog = new HistoryLog({
      action,
      adminName: updatedBy,
      details: `Intent ${intentId} updated by ${updatedBy}`,
    });
    await newLog.save();
    console.log("History log saved:", newLog);
  } catch (error) {
    console.error("Error saving history log:", error);
  }
};

app.get("/api/protected-route", authMiddleware(["Admin"]), (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  res.json({ success: true, message: "Access granted" });
});

// Protecting a route for Officers only
app.get("/api/officer-route", authMiddleware(["Officer"]), (req, res) => {
  res.json({ success: true, message: "Officer access granted" });
});

app.get("/api/save-intents-to-db", async (req, res) => {
  try {
    const parent = `projects/${projectId}/agent`;

    // ดึง Intents และ Entity Types จาก Dialogflow
    const [intents] = await intentsClient.listIntents({ parent });
    console.log(`Fetched ${intents.length} intents from Dialogflow.`);

    const [entityTypes] = await entityTypesClient.listEntityTypes({ parent });
    console.log(`Fetched ${entityTypes.length} entity types from Dialogflow.`);

    // แปลง Entity Types เป็น Map
    const entityMap = entityTypes.reduce((map, entityType) => {
      map[entityType.name] = entityType.entities.map((entity) => ({
        value: entity.value,
        synonyms: entity.synonyms,
      }));
      return map;
    }, {});

    // Map Intents จาก Dialogflow
    const formattedIntents = intents.map((intent) => {
      const entitytypes =
        intent.parameters
          ?.map((param) => {
            const entityName = param.entityTypeDisplayName;
            const entityId = Object.keys(entityMap).find((key) =>
              entityMap[key]?.some((entity) => entity.value === entityName)
            );

            return entityId ? { entityId, entityName } : null;
          })
          .filter(Boolean) || [];

      if (!formattedIntents || formattedIntents.length === 0) {
        return res.status(400).json({ message: "No intents to save" });
      }
      return {
        displayName: intent.displayName,
        trainingPhrases: intent.trainingPhrases.map((phrase) =>
          phrase.parts.map((part) => part.text).join(" ")
        ),
        responses: intent.messages
          ? intent.messages.map((message) =>
              message.text ? message.text.text.join(" ") : ""
            )
          : [],
        entitytypes,
        source: "dialogflow",
      };
    });

    await Intent.deleteMany({});
    await Intent.insertMany(formattedIntents);

    res.json({
      message: "Intents with entity types saved to MongoDB successfully.",
    });
  } catch (error) {
    console.error(
      "Error fetching intents or entities from Dialogflow:",
      error.message
    );
    res.status(500).json({
      message: `Error syncing intents and entity types from Dialogflow: ${error.message}`,
    });
  }
});

app.get("/api/entity-types/dialogflow", async (req, res) => {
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

    // ลบข้อมูลเก่าทั้งหมดก่อนบันทึกใหม่ (ถ้าจำเป็น)
    await EntityType.deleteMany({});

    // บันทึกข้อมูลใหม่ลงใน MongoDB
    await EntityType.insertMany(formattedEntityTypes);

    // ส่งข้อมูลที่บันทึกลงไป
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
});

app.post("/api/dialogflow", async (req, res) => {
  const { sessionId, query } = req.body;

  if (!sessionId || !query) {
    return res.status(400).send("Session ID and query are required");
  }

  const sessionPath = sessionClient.projectAgentSessionPath(
    projectId,
    sessionId
  );

  const request = {
    session: sessionPath,
    queryInput: {
      text: {
        text: query,
        languageCode: "th",
      },
    },
  };

  try {
    const responses = await sessionClient.detectIntent(request);
    const result = responses[0].queryResult;
    res.send(result);
  } catch (error) {
    console.error("Dialogflow API error: ", error.message);
    // res.status(500).send(Error processing the request: $ { error.message });
  }
});

app.get("/api/intents/dialogflow", async (req, res) => {
  try {
    const parent = `projects/${projectId}/agent`;
    const [intents] = await intentsClient.listIntents({ parent });

    if (!intents || intents.length === 0) {
      return res.status(400).send("No intents found");
    }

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
    }));

    await Intent.deleteMany({});
    await Intent.insertMany(formattedIntents);

    res.send(formattedIntents);
  } catch (error) {
    console.error("Error fetching intents from Dialogflow:", error.message);
    res
      .status(500)
      .send(`Error fetching intents from Dialogflow: ${error.message}`);
  }
});

// Update an existing intent
app.post("/api/intents/:id", async (req, res) => {
  const intentId = req.params.id;
  const { displayName, trainingPhrases, responses } = req.body;

  if (!intentId) {
    return res.status(400).send("Intent ID is required");
  }

  const intentPath = intentsClient.intentPath(projectId, intentId);

  const intent = {
    name: intentPath,
    displayName: displayName,
    trainingPhrases: trainingPhrases.map((phrase) => ({
      type: "EXAMPLE",
      parts: [{ text: phrase }],
    })),
    messages: responses.map((response) => ({
      text: { text: [response] },
    })),
  };

  if (!trainingPhrases || !responses) {
    return res.status(400).send("Training phrases and responses are required");
  }

  const request = {
    intent: intent,
    updateMask: {
      paths: ["display_name", "training_phrases", "messages"],
    },
  };

  try {
    console.log("Dialogflow Request:", request); // ตรวจสอบ request ที่ส่งไปยัง Dialogflow
    const [response] = await intentsClient.updateIntent(request);
    console.log("Dialogflow Response:", response); // ตรวจสอบ response จาก Dialogflow

    // Log history
    await logHistory("Updated Intent", displayName, "Admin User");

    // Update intent in MongoDB
    await Intent.findOneAndUpdate(
      { _id: intentId },
      {
        displayName: displayName,
        trainingPhrases: trainingPhrases,
        responses: responses,
      }
    );

    res.send(response);
  } catch (error) {
    console.error("Error updating intent:", error.message);
    res.status(500).send(`Error updating intent: ${error.message}`);
  }
});

// Fetch history logs
app.get("/api/history", async (req, res) => {
  try {
    const historyLogs = await HistoryLog.find(); // Fetch all history logs from the database
    res.json(historyLogs); // Send data back to requester
  } catch (error) {
    console.error("Error fetching history logs:", error); // Check error
    res.status(500).json({ error: "Failed to fetch history logs" });
  }
});

app.use("/api/categories", categoryRoutes);

app.get("/api/categories", async (req, res) => {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: "Error fetching categories" });
  }
});

app.post("/api/save-data", async (req, res) => {
  const { category, ...otherData } = req.body; // รับค่า category และข้อมูลอื่นๆ จาก request body

  try {
    res.status(200).json({ message: "Data saved successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error saving data" });
  }
});

app.use("/api/entity-types", entityRoutes);
router.post("/entity-types/dialogflow", entityController.createEntity);

app.use("/api/officers", officersRouter);
// app.use('/api/login', loginRouter);

app.get("/api/test", (req, res) => {
  res.json({ message: "Server is working!" });
});

app.get("/api/sync-intents-from-dialogflow", async (req, res) => {
  try {
    const parent = `projects/${projectId}/agent`;

    // ดึง Intents จาก Dialogflow
    const [intents] = await intentsClient.listIntents({ parent });
    console.log(`Fetched ${intents.length} intents from Dialogflow.`);

    const formattedIntents = intents.map((intent) => ({
      displayName: intent.displayName,
      trainingPhrases: intent.trainingPhrases.map((phrase) =>
        phrase.parts.map((part) => part.text).join(" ")
      ),
      responses: intent.messages
        ? intent.messages.map((message) =>
            message.text ? message.text.text.join(" ") : ""
          )
        : [],
      source: "dialogflow", // Intent นี้มาจาก Dialogflow
      // category: uncategorizedId, // ตั้งเป็น "Uncategorized" โดยดีฟอลต์
    }));

    if (!formattedIntents || formattedIntents.length === 0) {
      return res.status(400).json({ message: "No intents to sync" });
    }

    // ลบ Intents เก่าทั้งหมดใน MongoDB และเพิ่มใหม่
    await Intent.deleteMany({ source: "dialogflow" });
    await Intent.insertMany(formattedIntents);

    res
      .status(200)
      .json({ message: "Intents synced from Dialogflow successfully." });
  } catch (error) {
    console.error("Error syncing intents from Dialogflow:", error.message);
    res.status(500).json({ message: "Error syncing intents from Dialogflow." });
  }
});

app.use("/api", intentRoutes);
// Start server
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
