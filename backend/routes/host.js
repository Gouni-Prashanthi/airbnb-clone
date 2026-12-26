const express = require("express");
const { protect } = require("../middleware/auth");
const Property = require("../models/Property");

const router = express.Router();

// ADD PROPERTY
router.post("/add", protect, async (req, res) => {
  try {

    const { name, location, price, description, image } = req.body;

    if (!name || !location || !price || !description) {
      return res.status(400).json({
        message: "Please provide all required details"
      });
    }

    if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
      return res.status(400).json({
        message: "Please enter a valid price"
      });
    }

    const property = new Property({
      hostId: req.user.userId,
      name,
      location,
      price: Number(price),
      description,
      image: image || ""
    });

    await property.save();

    res.status(201).json({
      message: "Property added successfully!",
      property
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET MY PROPERTIES
router.get("/my-properties", protect, async (req, res) => {
  try {

    const properties = await Property.find({
      hostId: req.user.userId
    }).sort({ createdAt: -1 });

    res.status(200).json(properties);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE MY PROPERTY
router.put("/update/:id", protect, async (req, res) => {
  try {
    const { name, location, price, description, image } = req.body;

    if (!name || !location || !price || !description) {
      return res.status(400).json({
        message: "Please provide all required details"
      });
    }

    if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
      return res.status(400).json({
        message: "Please enter a valid price"
      });
    }

    const property = await Property.findOneAndUpdate(
      {
        _id: req.params.id,
        hostId: req.user.userId
      },
      {
        name,
        location,
        price: Number(price),
        description,
        image: image || ""
      },
      { new: true, runValidators: true }
    );

    if (!property) {
      return res.status(404).json({
        message: "Property not found or you do not own it"
      });
    }

    res.status(200).json({
      message: "Property updated successfully!",
      property
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE MY PROPERTY
router.delete("/delete/:id", protect, async (req, res) => {
  try {

    const property = await Property.findOneAndDelete({
      _id: req.params.id,
      hostId: req.user.userId
    });

    if (!property) {
      return res.status(404).json({
        message: "Property not found or you do not own it"
      });
    }

    res.status(200).json({
      message: "Property deleted successfully!"
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;