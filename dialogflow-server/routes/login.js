const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Officer = require("../models/officer");
const router = express.Router();

router.post("/", async (req, res) => {
  const { email, password, role } = req.body;

  try {
    const user = await Officer.findOne({
      email: { $regex: `^${email}$`, $options: "i" },
    });

    if (!user) {
      console.log("User not found for email:", email);
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    console.log(
      `Comparing passwords: Input(${password}) vs Stored(${user.password})`
    );

    if (!isMatch) {
      console.log("Password mismatch for email:", email);
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    if (user.role !== role) {
      console.log("Role mismatch for email:", { email, role });
      return res
        .status(403)
        .json({ success: false, message: "Access denied for this role" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
