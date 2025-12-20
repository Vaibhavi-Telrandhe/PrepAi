    const mongoose = require("mongoose");

const mockInterviewSchema = new mongoose.Schema({
  session: { type: mongoose.Schema.Types.ObjectId, ref: "Session" },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  questions: [
    {
      question: String,
      userAnswer: String,
      aiFeedback: String,
      isCorrect: { type: Boolean, default: false },
      isFollowUpAsked: { type: Boolean, default: false },
    },
  ],
  currentQuestionIndex: { type: Number, default: 0 },
  completed: { type: Boolean, default: false },
  score: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model("MockInterview", mockInterviewSchema);
