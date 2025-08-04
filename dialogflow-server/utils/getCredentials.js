// const Agent = require('../models/Agent'); 
// const fs = require('fs');
// const path = require('path');

// async function getDialogflowCredentials(agentId) {
//     const agent = await Agent.findById(agentId);
//     if (!agent) throw new Error("Agent not found");

//     const credentialsPath = path.join(__dirname, `..${agent.accessKey}`);
//     if (!fs.existsSync(credentialsPath)) throw new Error("Credentials file not found");

//     return JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
// }

// module.exports = { getDialogflowCredentials };
