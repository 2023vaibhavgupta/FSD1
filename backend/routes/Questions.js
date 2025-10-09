const express = require("express");
const Question = require("../models/Question");
const auth = require("../middleware/auth");
const router = express.Router();

// Get all questions (public)
router.get("/", async (req, res, next) => {
  try {
    const questions = await Question.find({});
    res.json({ questions });
  } catch (err) {
    next(err);
  }
});

// Add a new question (protected: only admin)
router.post("/", auth(["admin"]), async (req, res, next) => {
  try {
    const { topic, question, answer } = req.body;
    const newQuestion = await Question.create({ topic, question, answer });
    res.status(201).json({ question: newQuestion });
  } catch (err) {
    next(err);
  }
});

module.exports = router;