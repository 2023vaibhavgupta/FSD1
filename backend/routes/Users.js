const express = require("express");
const User = require("../models/User");
const auth = require("../middleware/auth");
const router = express.Router();

// Get a user by ID (protected)
router.get("/:id", auth(), async (req, res, next) => {
  try {
    // Only allow the user to access their own data or admin
    if (req.user.id !== req.params.id && req.user.role !== "admin")
      return res.status(403).json({ message: "Not authorized" });
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// Update user profile (protected)
router.put("/:id", auth(), async (req, res, next) => {
  try {
    if (req.user.id !== req.params.id && req.user.role !== "admin")
      return res.status(403).json({ message: "Not authorized" });
    const { name, email, bio, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, bio, avatar },
      { new: true, runValidators: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

module.exports = router;