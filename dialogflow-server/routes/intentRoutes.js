const express = require("express");
const router = express.Router();
const intentsController = require("../controllers/intentController");

router.get("/intents", intentsController.getAllIntents);
router.get("/intents/:id", intentsController.getIntentById);
router.put("/intents/:id", intentsController.updateIntent);
router.post("/intents", async (req, res) => {
  try {
    await intentsController.createIntent(req, res);
    await intentsController.syncIntentsFromDialogflow();
  } catch (error) {
    console.error("Error syncing intents after creation:", error);
    res.status(500).json({ message: "Error syncing intents after creation" });
  }
});

router.delete("/intents/:id", intentsController.deleteIntent);
router.get("/sync-intents", intentsController.syncIntentsFromDialogflow);

module.exports = router;
