const EntityModel = require("../models/EntityType");
const { v4: uuid } = require("uuid");
const { entityTypesClient, projectId } = require("../config/dialogflowClient");
const { logHistory } = require("./dialogflowController");

const jwt = require("jsonwebtoken");

const check_username = (token) => {
  console.log("Token:", token);
};

const createEntity = async (req, res) => {
  const { displayName, kind, entities } = req.body;
  const id = displayName?.split("/").pop() || uuid();

  if (
    !displayName ||
    !kind ||
    !entities ||
    !Array.isArray(entities) ||
    entities.length === 0
  ) {
    return res.status(400).json({ message: "กรุณากรอกข้อมูลที่จำเป็นทั้งหมด" });
  }

  try {
    const formattedEntities = entities.map((ent) => ({
      value: ent.value?.trim() || "N/A",
      synonyms: Array.isArray(ent.synonyms)
        ? ent.synonyms.map((syn) => syn.trim()).filter(Boolean)
        : [],
    }));

    console.log(
      "Formatted Entities:",
      JSON.stringify(formattedEntities, null, 2)
    );

    const request = {
      parent: `projects/${projectId}/agent`,
      entityType: {
        displayName: displayName.trim(),
        kind,
        entities: formattedEntities,
      },
    };

    console.log("Sending to Dialogflow:", JSON.stringify(request, null, 2));
    const [response] = await entityTypesClient.createEntityType(request);
    console.log("Created in Dialogflow:", JSON.stringify(response, null, 2));
    const newEntity = new EntityModel({
      id,
      displayName,
      kind,
      entities: formattedEntities,
    });

    const savedEntity = await newEntity.save();
    console.log("Saved in MongoDB:", JSON.stringify(savedEntity, null, 2));

    const updatedBy = req.body.username || "Admin";
    await logHistory(
      "Created Entity",
      savedEntity.displayName,
      updatedBy,
      kind
    );

    return res.status(201).json({ savedEntity, dialogflowEntity: response });
  } catch (error) {
    console.error("Error creating entity:", error.message);
    res.status(500).json({ message: "Error creating entity" });
  }
};

const createEntityHandler = async (req, res) => {
  console.log("Incoming Data:", JSON.stringify(req.body, null, 2));

  const { id, displayName, kind, entities } = req.body;
  if (!id || !displayName || !kind || !entities || entities.length === 0) {
    return res.status(400).json({ message: "กรุณากรอกข้อมูลที่จำเป็นทั้งหมด" });
  }

  const newEntity = new EntityModel({
    id,
    displayName,
    kind,
    entities,
  });

  try {
    const savedEntity = await newEntity.save();
    console.log(
      "Entity saved successfully:",
      JSON.stringify(savedEntity, null, 2)
    );
    return res.status(201).json(savedEntity);
  } catch (error) {
    console.error("Error saving to MongoDB:", error.message);
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Validation Error" });
    } else {
      return res.status(500).json({ message: "Error saving to MongoDB" });
    }
  }
};

const getEntityById = async (req, res) => {
  try {
    const id = req.params.id;
    console.log(`Received ID: ${id}`);

    const entity = await EntityModel.findOne({ id });
    if (!entity) {
      console.error("Entity not found in MongoDB");
      return res.status(404).json({ message: "Entity not found" });
    }
    console.log("Found Entity:", entity);
    res.json(entity);
  } catch (error) {
    console.error("Error fetching entity by ID:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

const updateEntity = async (req, res) => {
  try {
    const { id } = req.params;
    const { displayName, kind, entities } = req.body;

    console.log(`Updating Entity ID: ${id}`);

    const existingEntity = await EntityModel.findOne({ id });
    if (!existingEntity) {
      return res.status(404).json({ message: "Entity not found in MongoDB" });
    }

    const updatedEntity = await EntityModel.findOneAndUpdate(
      { id: id },
      { displayName, kind, entities },
      { new: true }
    );

    console.log("Updated Entity in MongoDB:", updatedEntity);

    const dialogflowRequest = {
      entityType: {
        name: `projects/${projectId}/agent/entityTypes/${id}`,
        displayName,
        kind,
        entities: entities.map((ent) => ({
          value: ent.value?.trim(),
          synonyms: ent.synonyms.map((syn) => syn.trim()).filter(Boolean),
        })),
      },
      updateMask: { paths: ["display_name", "entities"] },
    };

    const [dialogflowResponse] = await entityTypesClient.updateEntityType(
      dialogflowRequest
    );

    console.log("Updated Entity in Dialogflow:", dialogflowResponse);

    const updatedBy = req.body.username || "Admin";
    await logHistory(
      "Updated Entity",
      updatedEntity.displayName,
      updatedBy,
      kind
    );

    res.json({
      message: "Entity updated successfully",
      mongoEntity: updatedEntity,
      dialogflowEntity: dialogflowResponse,
    });
  } catch (error) {
    console.error("Error updating entity:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const deleteEntity = async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`Deleting Entity ID: ${id}`);

    const deletedEntity = await EntityModel.findOneAndDelete({ id });

    if (!deletedEntity) {
      return res.status(404).json({ message: "Entity not found in MongoDB" });
    }

    console.log("Deleted from MongoDB:", deletedEntity);

    const dialogflowRequest = {
      name: `projects/${projectId}/agent/entityTypes/${id}`,
    };

    await entityTypesClient.deleteEntityType(dialogflowRequest);

    console.log("Deleted from Dialogflow:", dialogflowRequest.name);

    const updatedBy = req.body.username || "Admin";
    await logHistory(
      "Deleted Entity",
      deletedEntity.displayName,
      updatedBy,
      deletedEntity.kind
    );

    res.json({ message: "Entity deleted successfully" });
  } catch (error) {
    console.error("Error deleting entity:", error);
    res
      .status(500)
      .json({ message: "Error deleting entity", error: error.message });
  }
};

module.exports = {
  createEntityHandler,
  getEntityById,
  createEntity,
  updateEntity,
  deleteEntity,
};
