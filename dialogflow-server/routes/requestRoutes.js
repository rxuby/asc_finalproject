const express = require("express");
const router = express.Router();
const Request = require("../models/Request");
const authenticateAdmin = require("../middleware/authMiddleware");
const bcrypt = require("bcryptjs");

router.get("/", authenticateAdmin(["admin"]), async (req, res) => {
  try {
    const requests = await Request.find({ status: "pending" }).populate(
      "userId",
      "email"
    );
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/password-reset", async (req, res) => {
  const { email, newPassword } = req.body;

  if (!email || !newPassword) {
    return res.status(400).json({ message: "กรุณากรอกข้อมูลให้ครบถ้วน" });
  }

  try {
    const passwordRequest = new Request({
      email,
      newPassword,
      status: "pending",
      createdAt: new Date(),
    });

    await passwordRequest.save();
    res
      .status(201)
      .json({ message: "คำร้องขอเปลี่ยนรหัสผ่านถูกบันทึกเรียบร้อยแล้ว" });
  } catch (error) {
    console.error("Error creating password reset request:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/password-reset", async (req, res) => {
  try {
    const requests = await Request.find({ requestType: "password-reset" });
    res.json(requests);
  } catch (error) {
    console.error("Error fetching password reset requests:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post(
  "/password-requests/:id/approve",
  authenticateAdmin(["admin"]),
  async (req, res) => {
    try {
      const request = await Request.findById(req.params.id);

      if (!request) {
        return res.status(404).json({ message: "Request not found" });
      }

      const user = await User.findOne({ email: request.email });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const hashedPassword = await bcrypt.hash(request.newPassword, 10);

      user.password = hashedPassword;
      await user.save();

      request.status = "approved";
      request.newPassword = undefined;
      await request.save();

      res.status(200).json({ message: "Password reset request approved" });
    } catch (error) {
      console.error("Error approving request:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

router.post(
  "/password-requests/:id/reject",
  authenticateAdmin(["admin"]),
  async (req, res) => {
    try {
      const request = await Request.findById(req.params.id);

      if (!request) {
        return res.status(404).json({ message: "Request not found" });
      }

      request.status = "rejected";
      await request.save();

      res.status(200).json({ message: "Password reset request rejected" });
    } catch (error) {
      console.error("Error rejecting request:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

module.exports = router;
