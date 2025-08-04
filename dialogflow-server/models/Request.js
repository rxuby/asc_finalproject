const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({
  email: { type: String, required: true },
  newPassword: { type: String, required: true },
  requestType: {
    type: String,
    enum: ["password-reset"],
    default: "password-reset",
  },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Request", requestSchema);
