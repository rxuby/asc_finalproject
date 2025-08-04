// testLogHistory.js
const mongoose = require("mongoose");
const HistoryLog = require("./HistoryLog");

mongoose
  .connect("mongodb_url", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log("MongoDB connected");
    const testLog = new HistoryLog({
      action: "Test Action",
      adminName: "Test Admin",
      intentId: "test-intent-id",
      details: "This is a test log entry",
    });

    testLog
      .save()
      .then((doc) => {
        console.log("Document saved:", doc);
        mongoose.connection.close();
      })
      .catch((err) => {
        console.error("Error saving document:", err);
        mongoose.connection.close();
      });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });
