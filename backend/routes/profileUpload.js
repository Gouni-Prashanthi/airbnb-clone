const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs").promises;
const { protect } = require("../middleware/auth");
const User = require("../models/User");

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  }
});

router.post("/", protect, upload.single("profilePicture"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a profile picture"
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { profilePicture: `/uploads/${req.file.filename}` },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Profile picture uploaded successfully",
      user
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/", protect, async (req, res) => {
  try {
    const previousUser = await User.findByIdAndUpdate(
      req.user.userId,
      { profilePicture: "" },
      { new: false }
    );

    if (!previousUser) {
      return res.status(404).json({ message: "User not found" });
    }

    if (previousUser.profilePicture) {
      const filePath = path.join(
        __dirname,
        "../uploads",
        path.basename(previousUser.profilePicture)
      );

      try {
        await fs.unlink(filePath);
      } catch (error) {
        if (error.code !== "ENOENT") {
          console.error("Could not delete photo file:", error);
        }
      }
    }

    const user = await User.findById(req.user.userId).select("-password");
    res.json({ message: "Profile picture removed", user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;