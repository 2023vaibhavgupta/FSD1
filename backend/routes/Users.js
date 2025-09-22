const express = require("express");
const User = require("../models/User");
const router = express.Router();

// Get a user by ID (for profile)
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Update user profile
router.put("/:id", async (req, res) => {
  try {
    const { name, email, bio, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, bio, avatar },
      { new: true, runValidators: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;