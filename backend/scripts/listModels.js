// backend/scripts/listModels.js
// Lists available models for the GEMINI_API_KEY in your .env
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

(async () => {
  try {
    console.log("Listing available models for this API key...");
    const res = await client.listModels();
    // Pretty-print only model names + supported methods to keep output readable
    if (res && Array.isArray(res.models)) {
      res.models.forEach((m) => {
        console.log(`- name: ${m.name}`);
        if (m.methodInfo) {
          Object.keys(m.methodInfo).forEach((method) => {
            console.log(`    supports: ${method}`);
          });
        }
      });
    } else {
      console.log(JSON.stringify(res, null, 2));
    }
  } catch (err) {
    console.error("Failed to list models:", err);
  }
})();
