const express = require("express");
const Booking = require("../models/Booking");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// CREATE BOOKING
router.post("/create", protect, async (req, res) => {
  try {
    const {
      propertyName,
      location,
      checkIn,
      checkOut,
      guests,
      totalPrice
    } = req.body;

    // CHECK REQUIRED DETAILS
    if (
      !propertyName ||
      !location ||
      !checkIn ||
      !checkOut ||
      guests === undefined ||
      totalPrice === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all booking details"
      });
    }

    // CHECK VALID DATES
    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);

    if (
      isNaN(startDate.getTime()) ||
      isNaN(endDate.getTime()) ||
      startDate >= endDate
    ) {
      return res.status(400).json({
        message: "Please provide valid booking dates."
      });
    }

    // CHECK GUESTS AND PRICE
    if (
      !Number.isInteger(Number(guests)) ||
      Number(guests) < 1 ||
      !Number.isFinite(Number(totalPrice)) ||
      Number(totalPrice) <= 0
    ) {
      return res.status(400).json({
        message: "Invalid guest count or booking price."
      });
    }

    // CHECK PROPERTY AVAILABILITY
    const existingBooking = await Booking.findOne({
      propertyName,
      location,
      checkIn: { $lt: endDate },
      checkOut: { $gt: startDate }
    });

    if (existingBooking) {
      return res.status(409).json({
        message: "This property is already booked for these dates."
      });
    }

    // SAVE BOOKING
    const booking = new Booking({
      userId: req.user.userId,
      propertyName,
      location,
      checkIn: startDate,
      checkOut: endDate,
      guests: Number(guests),
      totalPrice: Number(totalPrice)
    });

    await booking.save();

    res.status(201).json({
      message: "Booking saved successfully!",
      booking
    });

  } catch (error) {
    console.error("Booking Error:", error);

    res.status(500).json({
      message: "Booking failed: " + error.message
    });
  }
});

// GET MY BOOKINGS
router.get("/my-bookings", protect, async (req, res) => {
  try {
    const bookings = await Booking.find({
      userId: req.user.userId
    }).sort({ createdAt: -1 });

    res.status(200).json(bookings);

  } catch (error) {
    console.error("Fetch Bookings Error:", error);

    res.status(500).json({
      message: error.message
    });
  }
});

// ADMIN DASHBOARD STATISTICS
router.get("/admin-stats", protect, adminOnly, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalBookings = await Booking.countDocuments();

    const bookings = await Booking.find().sort({
      createdAt: -1
    });

    const totalRevenue = bookings.reduce(
      (total, booking) => total + booking.totalPrice,
      0
    );

    res.status(200).json({
      totalUsers,
      totalBookings,
      totalRevenue,
      bookings
    });

  } catch (error) {
    console.error("Admin Stats Error:", error);

    res.status(500).json({
      message: error.message
    });
  }
});

// ADMIN DELETE BOOKING
router.delete("/delete/:id", protect, adminOnly, async (req, res) => {
  try {
    const deletedBooking = await Booking.findByIdAndDelete(
      req.params.id
    );

    if (!deletedBooking) {
      return res.status(404).json({
        message: "Booking not found"
      });
    }

    res.status(200).json({
      message: "Booking deleted successfully"
    });

  } catch (error) {
    console.error("Delete Booking Error:", error);

    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;