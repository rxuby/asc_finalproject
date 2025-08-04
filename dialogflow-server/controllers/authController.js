const crypto = require("crypto");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    return res.status(404).json({ message: "ไม่พบอีเมลนี้ในระบบ" });
  }

  const resetToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });
  const resetUrl = `http://localhost:3000/reset-password/${resetToken}`;
  const message = `กดที่ลิงก์นี้เพื่อรีเซ็ตรหัสผ่านของคุณ: ${resetUrl}`;

  try {
    await sendEmail({
      to: email,
      subject: "รีเซ็ตรหัสผ่าน",
      text: message,
    });
    res.json({ message: "ลิงก์รีเซ็ตรหัสผ่านถูกส่งไปที่อีเมลของคุณ" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "ไม่สามารถส่งอีเมลได้" });
  }
};

exports.resetPassword = async (req, res) => {
  const { token, password } = req.body;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(400).json({ message: "ไม่พบผู้ใช้" });
    }

    user.password = password;
    await user.save();

    res.json({ message: "รีเซ็ตรหัสผ่านสำเร็จ" });
  } catch (error) {
    console.error("Error resetting password:", error);
    res.status(400).json({ message: "โทเค็นไม่ถูกต้องหรือหมดอายุ" });
  }
};
