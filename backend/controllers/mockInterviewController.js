const MockInterview = require("../models/MockInterview");
const Session = require("../models/sessionModel");
const axios = require("axios");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1/models";

// models to try in order (availability varies); fallbacks will be attempted
const GEMINI_MODELS = [
  "gemini-2.5-pro",
  "gemini-2.1",
  "gemini-1.5-pro",
  "gemini-1.5-flash",
  "gemini-pro",
];

async function callGemini(prompt) {
  if (!GEMINI_API_KEY) return null;

  const payload = { contents: [{ parts: [{ text: prompt }] }] };

  for (const model of GEMINI_MODELS) {
    const url = `${GEMINI_BASE}/${model}:generateContent?key=${GEMINI_API_KEY}`;
    try {
      const res = await axios.post(url, payload);
      if (res?.data) return res.data;
    } catch (err) {
      console.warn(`Gemini model ${model} failed:`, err?.response?.status || err?.message);
      // try next model
      continue;
    }
  }

  return null;
}

// ---------------- START INTERVIEW ----------------
exports.startInterview = async (req, res) => {
  try {
    const { sessionId } = req.body;

    const session = await Session.findById(sessionId).populate("questions");
    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    const mockInterview = await MockInterview.create({
      session: sessionId,
      userId: req.user?._id || null,
      questions: session.questions.map((q) => ({
        question: q.question,
      })),
    });

    res.status(201).json({ mockInterview });
  } catch (error) {
    console.error("Start Interview Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------- SUBMIT ANSWER ----------------
exports.submitAnswer = async (req, res) => {
  try {
    const { interviewId, answer } = req.body;

    const interview = await MockInterview.findById(interviewId);
    if (!interview) {
      return res.status(404).json({ message: "Interview not found" });
    }

    const qIndex = interview.currentQuestionIndex;
    const currentQ = interview.questions[qIndex];

    // Gemini prompt - request correctness and feedback
    const prompt = `
You are a technical interviewer.
Question: ${currentQ.question}
Candidate Answer: ${answer}

Assess the candidate's answer. Respond ONLY in JSON with the following fields:
{
  "feedback": "short feedback explaining strengths/weaknesses",
  "correct": true | false,
  "followUp": true | false,
  "message": "next question or follow up"
}
`;

    // try calling Gemini with model fallbacks
    const geminiData = await callGemini(prompt);
    const text = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || null;

    // fallback to a safe dummy JSON string if no response
    // default to unable-to-assess and mark as incorrect to avoid optimistic scoring
    const rawText =
      text ||
      JSON.stringify({ feedback: "Could not assess answer (AI unavailable)", correct: false, followUp: false, message: "" });

    let ai;
    try {
      ai = JSON.parse(rawText);
    } catch (parseErr) {
      console.warn("Failed to parse AI JSON, using fallback:", parseErr?.message);
      ai = { feedback: "Could not assess answer (parse error)", correct: false, followUp: false, message: "" };
    }

    // determine correctness: only accept explicit boolean from AI. Default to false.
    const correct = typeof ai.correct === "boolean" ? ai.correct : false;

    currentQ.userAnswer = answer;
    currentQ.aiFeedback = ai.feedback;
    currentQ.isCorrect = correct;
    currentQ.isFollowUpAsked = ai.followUp;

    if (!ai.followUp) {
      interview.currentQuestionIndex += 1;
      if (interview.currentQuestionIndex >= interview.questions.length) {
        interview.completed = true;
      }
    }

    await interview.save();

    res.json({ interview, aiMessage: ai.message });
  } catch (error) {
    console.error("Submit Answer Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------- GET SCORE ----------------
exports.getScore = async (req, res) => {
  try {
    const { interviewId } = req.params;

    const interview = await MockInterview.findById(interviewId);
    if (!interview) {
      return res.status(404).json({ message: "Interview not found" });
    }

    const prompt = `
Score this interview from 0-100.
Give improvement tips.

Q&A:
${JSON.stringify(interview.questions)}

Respond ONLY JSON:
{
  "score": 75,
  "improvements": ["tip1", "tip2"]
}
`;

    const geminiData = await callGemini(prompt);
    const text = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || null;

    let ai;
    try {
      ai = text ? JSON.parse(text) : { score: 0, improvements: [] };
    } catch (parseErr) {
      console.warn("Failed to parse scoring AI JSON:", parseErr?.message);
      ai = { score: 0, improvements: [] };
    }

    // compute scores: prefer AI score if provided, otherwise compute from isCorrect flags
    const total = interview.questions.length || 0;
    const correctCount = interview.questions.filter((q) => q.isCorrect).length;

    // if AI returned a numeric score, keep it (but also compute counts)
    const aiScore = typeof ai.score === "number" ? ai.score : null;

    interview.score = aiScore !== null ? aiScore : correctCount; // store either AI score or number-correct
    await interview.save();

    const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    res.json({
      interview,
      score: {
        correct: correctCount,
        total,
        percent,
        aiScore: aiScore,
      },
      improvements: ai.improvements || [],
    });
  } catch (error) {
    console.error("Get Score Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
