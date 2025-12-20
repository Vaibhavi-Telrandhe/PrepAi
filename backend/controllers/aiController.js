import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

// Initialize Gemini client if key is present
let genAI = null;
if (process.env.GEMINI_API_KEY) {
  try {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  } catch (e) {
    console.warn("Failed to initialize GoogleGenerativeAI client:", e.message);
  }
}

// Small local fallback generator (deterministic simple Q/A)
const generateDummyQuestions = ({ role, experience, topicsToFocus, numberOfQuestions }) => {
  const questions = [];
  let count = 1;
  const topics = Array.isArray(topicsToFocus) ? topicsToFocus : [String(topicsToFocus)];
  for (let i = 0; i < numberOfQuestions; i++) {
    const topic = topics[i % topics.length] || "general";
    questions.push({
      question: `Question ${count}: ${role} - ${topic} (experience: ${experience})`,
      answer: `Sample answer for ${topic}`,
    });
    count++;
  }
  return questions;
};

// Helper: delay
const delay = (ms) => new Promise((res) => setTimeout(res, ms));

// Generate Q & A Controller with retry/backoff and fallback
export const generateQuestions = async (req, res) => {
  console.log("📡 Generating Interview Questions...");
  console.log("Request body:", req.body);

  const { role, experience, topicsToFocus, numberOfQuestions = 10 } = req.body || {};

  if (!role || !experience || !topicsToFocus || (Array.isArray(topicsToFocus) && topicsToFocus.length === 0)) {
    return res.status(400).json({ success: false, error: "Missing required fields: role, experience, topicsToFocus" });
  }

  const topicsString = Array.isArray(topicsToFocus) ? topicsToFocus.join(", ") : String(topicsToFocus);

  const prompt = `You are an expert interview coach. Generate exactly ${numberOfQuestions} interview questions for a ${role} with ${experience} years of experience.\nFocus specifically on these topics: ${topicsString}.\n\nReturn ONLY a valid JSON array in this format (no markdown):\n[ { "question": "...", "answer": "..." } ]`;

  // If client not initialized, immediately return dummy questions
  if (!genAI) {
    console.warn("GEMINI_API_KEY missing or client not initialized — returning fallback questions.");
    const questions = generateDummyQuestions({ role, experience, topicsToFocus, numberOfQuestions });
    return res.status(200).json({ success: true, questions });
  }

  const modelNamesToTry = [
    // Order of preference — adjust after you run listModels
    "gemini-2.5-flash",
    "gemini-1.5-pro",
    "gemini-1.5-flash",
  ];

  const maxRetries = 3;
  let lastError = null;

  for (const modelName of modelNamesToTry) {
    let attempt = 0;
    while (attempt < maxRetries) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        const output = await result.response.text();

        // Cleanup markdown fences if present
        let cleanedOutput = output.trim();
        if (cleanedOutput.startsWith("```json")) cleanedOutput = cleanedOutput.replace(/^```json\s*/, "").replace(/```\s*$/, "");
        else if (cleanedOutput.startsWith("```")) cleanedOutput = cleanedOutput.replace(/^```\s*/, "").replace(/```\s*$/, "");

        // Try parse
        let questions = [];
        try {
          questions = JSON.parse(cleanedOutput);
          if (!Array.isArray(questions)) questions = [questions];
        } catch (parseError) {
          console.warn("AI returned non-JSON or malformed JSON — returning fallback dummy questions.", parseError.message);
          // Fallback to dummy if parsing fails
          questions = generateDummyQuestions({ role, experience, topicsToFocus, numberOfQuestions });
        }

        return res.status(200).json({ success: true, questions });

      } catch (err) {
        lastError = err;
        const status = err?.status || (err?.response && err.response.status) || null;
        console.warn(`Attempt ${attempt + 1} for model ${modelName} failed:`, err.message || err);

        // If 5xx (server) or network error, retry with backoff
        if (!status || (status >= 500 && status < 600) || status === 429) {
          attempt++;
          const backoffMs = 500 * Math.pow(2, attempt); // 1s, 2s, 4s roughly
          console.log(`Retrying in ${backoffMs}ms...`);
          await delay(backoffMs);
          continue;
        }

        // For client errors (4xx other than 429), do not retry this model
        break;
      }
    }
  }

  // If we reach here, all attempts/models failed — return dummy questions and include error info
  console.error("All AI model attempts failed:", lastError);
  const fallbackQuestions = generateDummyQuestions({ role, experience, topicsToFocus, numberOfQuestions });
  return res.status(200).json({ success: true, questions: fallbackQuestions, warning: "Used fallback questions due to AI errors", error: lastError?.message });
};

// Generate explanation for a concept
export const generateExplanation = async (req, res) => {
  console.log("📡 Generating explanation...");
  const { question } = req.body;

  if (!question) {
    return res.status(400).json({ success: false, error: "Question/concept required" });
  }

  if (!genAI) {
    console.warn("GEMINI_API_KEY missing — returning fallback explanation.");
    return res.status(200).json({
      success: true,
      title: "Explanation",
      explanation: `This is a fallback explanation for: ${question}. Please set GEMINI_API_KEY to get AI-generated explanations.`,
    });
  }

  try {
    const prompt = `Explain the following concept clearly and concisely for an interview context:\n\n"${question}"\n\nProvide a detailed but understandable explanation.`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    const explanation = await result.response.text();

    res.status(200).json({
      success: true,
      title: "Explanation",
      explanation: explanation.trim(),
    });
  } catch (err) {
    console.error("❌ Explanation Error:", err.message);
    res.status(200).json({
      success: true,
      title: "Explanation",
      explanation: `Could not generate explanation for "${question}" at this moment. Please try again later.`,
    });
  }
};