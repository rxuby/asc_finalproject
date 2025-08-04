const { GoogleAuth } = require("google-auth-library");
const axios = require("axios");

const auth = new GoogleAuth({
  scopes: ["https://www.googleapis.com/auth/cloud-platform"],
  keyFilename: "../credentials.json",
});

const dialogflowAPI = {
  createEntity: async (entityData) => {
    try {
      const auth = new GoogleAuth({
        scopes: ["https://www.googleapis.com/auth/cloud-platform"],
        keyFilename: "../credentials.json",
      });
      const client = await auth.getClient();
      const token = await client.getAccessToken();
      console.log("Access Token:", token);

      const url = `https://dialogflow.googleapis.com/v2/projects/as-chatbot-mucl/agent/entityTypes`;
      const response = await axios.post(url, entityData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      return response.data;
    } catch (error) {
      console.error(
        "Error creating entity:",
        error.response ? error.response.data : error.message
      );
      throw error;
    }
  },
};

module.exports = { dialogflowAPI };
