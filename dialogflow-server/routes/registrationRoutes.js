const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const bcrypt = require("bcryptjs");
const authenticate = require("../middleware/authenticate");
const RegistrationRequest = require("../models/registrationRequest");
const User = require("../models/User");

router.post("/register-request", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Username or email already exists",
      });
    }

    const registrationRequest = new RegistrationRequest({
      username,
      email,
      password: password,
      status: "pending",
    });
    console.log("Password before hashing:", password);
    console.log("Registration request:", registrationRequest);
    await registrationRequest.save();

    res.status(201).json({
      success: true,
      message: "Registration request submitted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});
router.get("/registration-requests", async (req, res) => {
  console.log("เริ่มการดึงคำร้อง...");
  try {
    const requests = await RegistrationRequest.find({
      status: "pending",
    }).limit(50);
    console.log("ดึงคำร้องสำเร็จ:", requests);
    res.json(requests);
  } catch (error) {
    console.error("เกิดข้อผิดพลาด:", error);
    res.status(500).json({ message: "Error fetching registration requests" });
  }
});

router.post("/approve-registration/:requestId", async (req, res) => {
  const { requestId } = req.params;
  console.log("API called with requestId:", req.params.requestId);
  if (!mongoose.Types.ObjectId.isValid(requestId)) {
    return res.status(400).json({ message: "Invalid request ID" });
  }

  try {
    const request = await RegistrationRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    console.log("Password before hashing:", request.password);

    const newUser = new User({
      username: request.username,
      email: request.email,

      password: request.password,
      role: "officer",
      approved: true,
    });

    await newUser.save();

    request.status = "approved";
    await request.save();
    console.log("User registered and approved successfully:", newUser);
    res.json({
      message: "User registered and approved successfully",
      user: newUser,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/reject-registration/:requestId", async (req, res) => {
  const { requestId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(requestId)) {
    return res.status(400).json({ message: "Invalid request ID" });
  }

  try {
    const request = await RegistrationRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    request.status = "rejected";
    await request.save();

    res.json({ message: "Registration request rejected" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  try {
    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
