//config/dialogflowClient.js

const dialogflow = require("@google-cloud/dialogflow");
const { log } = require("console");
const fs = require("fs");
const path = require("path");
const CREDENTIALS = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "../credentials.json"))
);
const projectId = CREDENTIALS.project_id;
const sessionClient = new dialogflow.SessionsClient({
  credentials: CREDENTIALS,
});
const intentsClient = new dialogflow.IntentsClient({
  credentials: CREDENTIALS,
});
const entityTypesClient = new dialogflow.EntityTypesClient({
  credentials: CREDENTIALS,
});
async function listEntityTypes() {
  try {
    const [result] = await entityTypesClient.listEntityTypes({
      parent: `projects/${projectId}/agent`,
    });
  } catch (error) {
    console.error("Error calling Dialogflow API:", error);
  }
}

listEntityTypes();
module.exports = { entityTypesClient, projectId, sessionClient, intentsClient };
