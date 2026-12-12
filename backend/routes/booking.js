const express = require("express");
const jwt = require("jsonwebtoken");
const Booking = require("../models/Booking");
const User = require("../models/User");

const router = express.Router();

// CREATE BOOKING
router.post("/create", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Please login first"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const {
      propertyName,
      location,
      checkIn,
      checkOut,
      guests,
      totalPrice
    } = req.body;

    if (!propertyName || !location || !checkIn ||
        !checkOut || !guests || !totalPrice) {
      return res.status(400).json({
        message: "Please provide all booking details"
      });
    }

    // CHECK PROPERTY AVAILABILITY
const existingBooking = await Booking.findOne({
  propertyName: propertyName,
  location: location,
  checkIn: { $lt: new Date(checkOut) },
  checkOut: { $gt: new Date(checkIn) }
});

if (existingBooking) {
  return res.status(409).json({
    message: "This property is already booked for these dates."
  });
}

if (new Date(checkIn) >= new Date(checkOut)) {
  return res.status(400).json({
    message: "Check-out date must be after check-in date."
  });
}

    const booking = new Booking({
      userId: decoded.userId,
      propertyName,
      location,
      checkIn,
      checkOut,
      guests,
      totalPrice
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
router.get("/my-bookings", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Please login first"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const bookings = await Booking.find({
      userId: decoded.userId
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
router.get("/admin-stats", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Please login first"
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (decoded.role !== "admin") {
      console.log("ADMIN TOKEN DATA:", decoded);
      return res.status(403).json({
        message: "Admin access required"
      });
    }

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
router.delete("/delete/:id", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Please login first"
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (decoded.role !== "admin") {
      return res.status(403).json({
        message: "Admin access required"
      });
    }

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