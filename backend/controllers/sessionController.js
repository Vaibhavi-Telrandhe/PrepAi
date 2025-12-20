const Session = require("../models/sessionModel");
const mongoose = require("mongoose");
const Question = require("../models/Question");

const createSession = async (req, res) => {
  try {
    console.log("📥 createSession called with body:", req.body);
    console.log("👤 User:", req.user?._id);

    const { role, experience, topicsToFocus, description } = req.body;
    if (!role || !experience || !topicsToFocus) {
      console.warn("⚠️ Missing required fields");
      return res.status(400).json({ message: "role, experience, and topicsToFocus are required." });
    }

    const topicsArray = Array.isArray(topicsToFocus) ? topicsToFocus : [topicsToFocus];

    const session = await Session.create({
      user: req.user._id,
      role,
      experience,
      topicsToFocus: topicsArray,
      description: description || "",
      questions: [],
    });

    console.log("✅ Session created:", session._id);

    // If frontend provided generated questions, insert them and attach to session
    const incomingQuestions = req.body.questions;
    if (incomingQuestions && Array.isArray(incomingQuestions) && incomingQuestions.length > 0) {
      console.log(`📝 Inserting ${incomingQuestions.length} questions...`);
      
      // Ensure each question has { question, answer }
      const toInsert = incomingQuestions.map((q) => ({
        session: session._id,
        question: q.question || q,
        answer: q.answer || "",
      }));

      const createdQuestions = await Question.insertMany(toInsert);
      console.log(`✅ ${createdQuestions.length} questions inserted`);
      
      session.questions.push(...createdQuestions.map((q) => q._id));
      await session.save();
      console.log("✅ Session updated with question references");
    }

    // Populate questions for response
    const populated = await Session.findById(session._id).populate("questions");
    console.log("📤 Returning populated session:", populated._id, "with", populated.questions.length, "questions");

    res.status(201).json({ session: populated });
  } catch (error) {
    console.error("❌ createSession error:", error);
    res.status(500).json({ message: "Server error while creating session", error: error.message });
  }
};

const getSessionById = async (req, res) => {
  try {
    const sessionId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(sessionId))
      return res.status(400).json({ message: "Invalid session ID" });

    const session = await Session.findById(sessionId)
      .populate("questions") // <-- populate full questions with _id
      .populate("user", "name email");

    if (!session) return res.status(404).json({ message: "Session not found" });

    res.status(200).json({ session });
  } catch (error) {
    console.error("getSessionById error:", error);
    res.status(500).json({ message: "Server error while fetching session", error: error.message });
  }
};

const getMySessions = async (req, res) => {
  try {
    const sessions = await Session.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ sessions });
  } catch (error) {
    console.error("getMySessions error:", error);
    res.status(500).json({ message: "Server error while fetching sessions", error: error.message });
  }
};

const deleteSession = async (req, res) => {
  try {
    const sessionId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(sessionId))
      return res.status(400).json({ message: "Invalid session ID" });

    const session = await Session.findOneAndDelete({ _id: sessionId, user: req.user._id });
    if (!session) return res.status(404).json({ message: "Session not found or not authorized" });

    res.status(200).json({ message: "Session deleted successfully" });
  } catch (error) {
    console.error("deleteSession error:", error);
    res.status(500).json({ message: "Server error while deleting session", error: error.message });
  }
};

module.exports = { createSession, getSessionById, getMySessions, deleteSession };

