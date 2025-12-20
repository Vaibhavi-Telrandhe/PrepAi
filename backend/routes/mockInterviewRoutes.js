const express = require("express");
const router = express.Router();
const mockInterviewController = require("../controllers/mockInterviewController");

router.post("/start", mockInterviewController.startInterview);
router.post("/answer", mockInterviewController.submitAnswer);
router.get("/score/:interviewId", mockInterviewController.getScore);

module.exports = router;
