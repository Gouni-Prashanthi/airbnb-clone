const express = require("express");
const Property = require("../models/Property");

const router = express.Router();

// GET ALL PROPERTIES
router.get("/", async (req, res) => {
  try {
    const properties = await Property.find()
      .sort({ createdAt: -1 });

    res.status(200).json(properties);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// GET PROPERTY BY ID
router.get("/:id", async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        message: "Property not found"
      });
    }

    res.status(200).json(property);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;