const express = require("express");
const Review = require("../models/Review");
const Booking = require("../models/Booking");
const { protect } = require("../middleware/auth");

const router = express.Router();

// ADD REVIEW
router.post("/add", protect, async (req, res) => {
  try {
    const { propertyName, rating, comment } = req.body;

    // CHECK REQUIRED DETAILS
    if (!propertyName || !rating || !comment) {
      return res.status(400).json({
        message: "Please provide all review details"
      });
    }

    // CHECK RATING
    if (
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5
    ) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5"
      });
    }

    // CHECK COMPLETED BOOKING
    const completedBooking = await Booking.findOne({
      userId: req.user.userId,
      propertyName,
      checkOut: { $lte: new Date() }
    });

    if (!completedBooking) {
      return res.status(403).json({
        message: "You can review this property only after completing your stay."
      });
    }

    // CREATE REVIEW
    const review = new Review({
      userId: req.user.userId,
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