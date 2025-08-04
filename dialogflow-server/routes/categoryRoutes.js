const express = require("express");
const router = express.Router();
const Category = require("../models/category");
const Intent = require("../models/Intent");

router.get("/", async (req, res) => {
  try {
    const categories = await Category.find().populate({
      path: "intents",
      select: "displayName",
    });
    res.json(categories);
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).send({ error: "Failed to fetch categories" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const category = await Category.findById(req.params.id).populate("intents");
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.send(category);
  } catch (error) {
    console.error("Error fetching category by id:", error);
    res.status(500).send({ error: "Failed to fetch category" });
  }
});

router.post("/", async (req, res) => {
  const { name, intents } = req.body;

  if (!name) {
    return res.status(400).json({ message: "Category name is required" });
  }

  try {
    const newCategory = new Category({ name, intents: [] });
    const savedCategory = await newCategory.save();

    if (intents && intents.length > 0) {
      // ลบ Intents ออกจากหมวดหมู่อื่น
      await Category.updateMany(
        { intents: { $in: intents } },
        { $pull: { intents: { $in: intents } } }
      );

      savedCategory.intents = intents;
      await savedCategory.save();
    }

    res.status(201).json(savedCategory);
  } catch (error) {
    console.error("Error creating category:", error);
    res.status(500).json({ error: "Failed to create category" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.status(200).json({ message: "Category deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting category" });
  }
});

router.delete("/:categoryId/intents/:intentId", async (req, res) => {
  const { categoryId, intentId } = req.params;

  try {
    console.log(`Removing intent ${intentId} from category ${categoryId}`);

    if (!categoryId || !intentId) {
      return res
        .status(400)
        .json({ message: "Missing categoryId or intentId" });
    }

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const intent = await Intent.findById(intentId);
    if (!intent) {
      return res.status(404).json({ message: "Intent not found" });
    }

    await Category.findByIdAndUpdate(
      categoryId,
      { $pull: { intents: intentId } },
      { new: true }
    );

    console.log(
      `Successfully removed intent ${intentId} from category ${categoryId}`
    );

    res
      .status(200)
      .json({ message: "Removed intent from category successfully." });
  } catch (error) {
    console.error("Error removing intent from category:", error);
    res
      .status(500)
      .json({
        message: "An error occurred while removing intent from category.",
      });
  }
});

router.put("/:categoryId/assign-intents", async (req, res) => {
  const { categoryId } = req.params;
  const { intentIds } = req.body;

  try {
    console.log(`Assigning intents to category ${categoryId}`);
    console.log("Intent IDs:", intentIds);

    if (!categoryId || !intentIds || intentIds.length === 0) {
      return res
        .status(400)
        .json({ message: "Category ID and Intent IDs are required" });
    }

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const validIntents = await Intent.find({ _id: { $in: intentIds } });
    if (validIntents.length === 0) {
      return res
        .status(400)
        .json({ message: "No valid intents found for assignment" });
    }

    await Category.updateMany(
      { intents: { $in: intentIds } },
      { $pull: { intents: { $in: intentIds } } }
    );

    const updatedCategory = await Category.findByIdAndUpdate(
      categoryId,
      { $addToSet: { intents: { $each: validIntents.map((i) => i._id) } } },
      { new: true }
    ).populate("intents");

    console.log("Updated category with intents:", updatedCategory);

    res.status(200).json({
      message: "Assigned intents to category successfully.",
      category: updatedCategory,
    });
  } catch (error) {
    console.error("Error assigning intents to category:", error);
    res
      .status(500)
      .json({
        message: "An error occurred while assigning intents to category.",
        error: error.message,
      });
  }
});

module.exports = router;
