const express = require("express");
const jwt = require("jsonwebtoken");
const Property = require("../models/Property");

const router = express.Router();

// ADD PROPERTY
router.post("/add", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "Please login first" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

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
      hostId: decoded.userId,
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
router.get("/my-properties", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "Please login first" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const properties = await Property.find({
      hostId: decoded.userId
    }).sort({ createdAt: -1 });

    res.status(200).json(properties);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE MY PROPERTY
router.delete("/delete/:id", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "Please login first" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const property = await Property.findOneAndDelete({
      _id: req.params.id,
      hostId: decoded.userId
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