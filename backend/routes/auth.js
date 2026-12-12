const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

// SIGNUP
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please provide name, email and password"
      });
    }

    const existingUser = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      role: "user"
    });

    await user.save();

    res.status(201).json({
      message: "Signup successful. Your account has been created."
    });

  } catch (error) {
    console.error("Signup Error:", error);
    res.status(500).json({ message: error.message });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please enter email and password"
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user) {
      return res.status(400).json({
        message: "User not found"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password"
      });
    }

    // Identify the administrator using backend configuration
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    console.log(
       "ADMIN EMAIL MATCH:",
        user.email.toLowerCase() === (process.env.ADMIN_EMAIL || "").trim().toLowerCase()
    );

    const role =
      adminEmail && user.email.toLowerCase() === adminEmail
        ? "admin"
        : (user.role || "user");

    // Save the correct role in MongoDB
    if (user.role !== role) {
      user.role = role;
      await user.save();
    }

    console.log("LOGIN USER:", user.email, "ROLE:", role);

    const token = jwt.sign(
      {
        userId: user._id,
        role: role
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: role
      }
    });

  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({
      message: "Login failed: " + error.message
    });
  }
});

// ADMIN VIEW ALL USERS
router.get("/admin-users", async (req, res) => {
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

    const users = await User.find().select("-password");

    res.status(200).json(users);

  } catch (error) {
    console.error("Admin Users Error:", error);

    res.status(500).json({
      message: error.message
    });
  }
});

// ADMIN DELETE USER
router.delete("/admin-users/:id", async (req, res) => {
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

    if (decoded.userId === req.params.id) {
      return res.status(400).json({
        message: "You cannot delete your own account"
      });
    }

    const deletedUser = await User.findByIdAndDelete(
      req.params.id
    );

    if (!deletedUser) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      message: "User deleted successfully"
    });

  } catch (error) {
    console.error("Delete User Error:", error);

    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;