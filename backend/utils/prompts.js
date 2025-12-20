/**
 * Generate prompt for AI to create interview questions
 * @param {string} role - Job role
 * @param {number|string} experience - Years of experience
 * @param {string[]} topicsToFocus - Array of topics to focus on
 * @param {number} numberOfQuestions - Number of questions to generate
 * @returns {string} - Prompt string
 */
const questionAnswerPrompt = (role, experience, topicsToFocus, numberOfQuestions) => {
  return `
You are an AI interview assistant. 
Create ${numberOfQuestions} interview questions for a ${role} with ${experience} years of experience.
Focus on the following topics: ${topicsToFocus.join(", ")}.

Output the result as a JSON array in the following format:

[
  {
    "question": "Question text here",
    "answer": "Answer text here"
  }
]
`;
};

/**
 * Generate prompt for AI to explain a concept
 * @param {string} question - The question or concept to explain
 * @returns {string} - Prompt string
 */
const conceptExplainPrompt = (question) => {
  return `
You are an AI assistant. Explain the following concept clearly and simply: 
"${question}"

Output the explanation as JSON in the following format:

{
  "explanation": "Your explanation here"
}
`;
};

// ✅ Export functions
module.exports = { questionAnswerPrompt, conceptExplainPrompt };
