const Question = require("../models/Question");
const Session = require("../models/sessionModel");

// Add multiple questions to a session
exports.addQuestionsToSession = async (req, res) => {
  try {
    const { sessionId, questions } = req.body;

    if (!sessionId || !questions || !Array.isArray(questions)) {
      return res.status(400).json({ message: "Invalid input data" });
    }

    const session = await Session.findById(sessionId);
    if (!session) return res.status(404).json({ message: "Session not found" });

    const createdQuestions = await Question.insertMany(
      questions.map((q) => ({
        session: sessionId,
        question: q.question,
        answer: q.answer || "",
      }))
    );

    session.questions.push(...createdQuestions.map((q) => q._id));
    await session.save();

    res.status(201).json(createdQuestions);
  } catch (error) {
    console.error("addQuestionsToSession error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Toggle pin on a question and return sorted questions
exports.togglePinQuestion = async (req, res) => {
  try {
    console.log("📌 Toggling pin for question:", req.params.id);

    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: "Question not found" });
    }

    // Toggle pin
    question.isPinned = !question.isPinned;
    await question.save();
    console.log("✅ Pin toggled. New status:", question.isPinned);

    // Fetch all questions for the session, pinned first
    const sessionQuestions = await Question.find({ session: question.session })
      .sort({ isPinned: -1, createdAt: 1 }); // pinned first, then oldest first

    res.status(200).json({ success: true, question, sessionQuestions });
  } catch (error) {
    console.error("togglePinQuestion error:", error);
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// Update note for a question
exports.updateQuestionNote = async (req, res) => {
  try {
    const { note } = req.body;
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ success: false, message: "Question not found" });

    question.note = note || "";
    await question.save();

    res.status(200).json({ success: true, question });
  } catch (error) {
    console.error("updateQuestionNote error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
