// module.exports = router;
const express = require("express");
const router = express.Router();
const intentmodel = require("../models/Intent");
const category = require("../models/category");

const createCategory = async (req, res) => {
  try {
    const { name, intents } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Category name is required" });
    }

    const newCategory = new Category({ name });
    const savedCategory = await newCategory.save();

    if (intents && intents.length > 0) {
      console.log("Intents to assign:", intents);
      await Category.updateMany(
        { intents: { $in: intents } },
        { $pull: { intents: { $in: intents } } }
      );

      await Intent.updateMany(
        { _id: { $in: intents } },
        { $set: { category: savedCategory._id } }
      );

      savedCategory.intents = intents;
      await savedCategory.save();
    }

    res.status(201).json(savedCategory);
  } catch (error) {
    console.error("Error creating category:", error);
    res.status(500).json({ error: "Failed to create category" });
  }
};

router.post("/", createCategory);

module.exports = router;
