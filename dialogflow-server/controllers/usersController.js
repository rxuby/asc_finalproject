const User = require("../models/User");

// Add officer email function
exports.addOfficerEmail = async (req, res) => {
  const { username, email, password, role } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      role,
    });

    await newUser.save();
    res.status(201).json({ message: "Officer email added successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to add officer email" });
  }
};
