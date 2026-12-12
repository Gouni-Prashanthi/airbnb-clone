const express = require("express");
const jwt = require("jsonwebtoken");
const Review = require("../models/Review");

const router = express.Router();

// ADD REVIEW
router.post("/add", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Please login first"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const { propertyName, rating, comment } = req.body;

    if (!propertyName || !rating || !comment) {
      return res.status(400).json({
        message: "Please provide all review details"
      });
    }

    if (!Number.isInteger(Number(rating)) ||
        Number(rating) < 1 || Number(rating) > 5) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5"
      });
    }

    const review = new Review({
      userId: decoded.userId,
      propertyName,
      rating: Number(rating),
      comment
    });

    await review.save();

    res.status(201).json({
      message: "Review added successfully!",
      review
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// GET PROPERTY REVIEWS
router.get("/:propertyName", async (req, res) => {
  try {
    const reviews = await Review.find({
      propertyName: req.params.propertyName
    })
      .populate("userId", "name")
      .sort({ createdAt: -1 });

    const averageRating = reviews.length
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0;

    res.status(200).json({
      reviews,
      averageRating: Number(averageRating.toFixed(1))
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;