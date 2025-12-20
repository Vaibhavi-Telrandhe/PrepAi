const express = require("express");
const { generateQuestions, generateExplanation } = require("../controllers/aiController.js");

const router = express.Router();

router.post("/generate-questions", generateQuestions);
router.post("/generate-explanation", generateExplanation);

module.exports = router;
