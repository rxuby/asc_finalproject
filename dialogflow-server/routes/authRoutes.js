const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const router = express.Router();
const nodemailer = require("nodemailer");

require("dotenv").config();
console.log("EMAIL_USER:", process.env.EMAIL_USER);
console.log("EMAIL_PASS:", process.env.EMAIL_PASS ? "Loaded" : "Not loaded");

router.post("/register", async (req, res) => {
  const { username, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: "Email already in use." });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = new User({
    username,
    email,
    password: hashedPassword,
  });

  try {
    await newUser.save();
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(500).json({ message: "Registration failed. Please try again." });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  console.log("User found:", user);
  if (!user) {
    return res.status(401).json({ message: "ไม่พบผู้ใช้งาน" });
  }
  console.log("User is approved:", user.approved);
  if (!user.approved) {
    return res
      .status(403)
      .json({ message: "บัญชีของคุณยังไม่ได้รับการอนุมัติ" });
  }

  console.log(
    "Comparing password:",
    password,
    "with stored password:",
    user.password
  );
  const isMatch = await bcrypt.compare(password, user.password);
  console.log("Comparing passwords:", password, user.password);
  console.log("Password received:", password);
  console.log("Stored password:", user.password);
  console.log("Password match result:", isMatch);
  if (!isMatch) {
    return res.status(401).json({ message: "รหัสผ่านไม่ถูกต้อง" });
  }

  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.json({
    token,
    role: user.role,
    username: user.username,
  });
});

router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: "กรุณากรอกอีเมล" });
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(404).json({ message: "ไม่พบผู้ใช้งาน" });
  }

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });
  const resetLink = `http://localhost:3000/reset-password?token=${token}`;
  await sendResetEmail(email, resetLink);

  return res.json({ message: "Reset link sent to your email" });
});

const sendResetEmail = async (email, resetLink) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "คำขอรีเซ็ตรหัสผ่านเครื่องมือสร้างแชทบอท",
    html: `<p>คลิกลิงก์ด้านล่างเพื่อตั้งค่ารหัสผ่านใหม่</p>
               <a href="${resetLink}">${resetLink}</a>`,
  };

  await transporter.sendMail(mailOptions);
};

router.post("/auth/forgot-password", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "กรุณากรอกอีเมล" });

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: "ไม่พบผู้ใช้งาน" });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });

  const resetLink = `http://localhost:3000/reset-password?token=${token}`;

  await sendResetEmail(email, resetLink);
  return res.json({ message: "Reset link sent to your email" });
});

router.post("/reset-password", async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword)
    return res.status(400).json({ message: "Invalid request" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(404).json({ message: "ไม่พบผู้ใช้งาน" });

    user.password = newPassword;
    await user.save();

    return res.json({ message: "อัปเดตรหัสผ่านสำเร็จ!" });
  } catch (err) {
    return res.status(400).json({ message: "Invalid or expired token" });
  }
});
router.post("/check-auth", async (req, res) => {
  const token =
    req.headers["authorization"] && req.headers["authorization"].split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: "Invalid token" });
    }

    res.json({ username: user.username });
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
});

module.exports = router;
