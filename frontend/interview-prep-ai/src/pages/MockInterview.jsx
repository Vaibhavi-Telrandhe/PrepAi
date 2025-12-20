import React, { useState } from "react";
import { useParams } from "react-router-dom";
import axiosInstance from "../utils/axiosinstance";
import { API_PATHS } from "../utils/apiPaths";
import toast from "react-hot-toast";

const MockInterview = () => {
  const { sessionId } = useParams();
  const [interview, setInterview] = useState(null);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [aiMessage, setAiMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [scoreData, setScoreData] = useState(null);
  const [improvements, setImprovements] = useState([]);

  const startInterview = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.post(
        API_PATHS.MOCK_INTERVIEW.START,
        { sessionId }
      );
      setInterview(res.data.mockInterview);
    } catch (err) {
      console.error(err);
      toast.error("Failed to start interview");
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!currentAnswer) return toast.error("Answer required");

    try {
      const res = await axiosInstance.post(
        API_PATHS.MOCK_INTERVIEW.ANSWER,
        {
          interviewId: interview._id,
          answer: currentAnswer,
        }
      );
      setInterview(res.data.interview);
      setAiMessage(res.data.aiMessage || "");
      setCurrentAnswer("");
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit answer");
    }
  };

  const getScore = async () => {
    try {
      const res = await axiosInstance.get(
        API_PATHS.MOCK_INTERVIEW.SCORE(interview._id)
      );
      setInterview(res.data.interview);
      setScoreData(res.data.score || null);
      setImprovements(res.data.improvements || []);
      const pct = res.data.score?.percent ?? (res.data.score?.correct ? Math.round((res.data.score.correct / res.data.score.total) * 100) : null);
      toast.success(pct !== null ? `Score: ${pct}%` : "Score calculated");
    } catch (err) {
      console.error(err);
      toast.error("Failed to get score");
    }
  };

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-xl font-semibold mb-4">Mock Interview</h2>

      {!interview && (
        <button
          onClick={startInterview}
          disabled={loading}
          className="px-4 py-2 bg-orange-500 text-white rounded"
        >
          {loading ? "Starting..." : "Start Interview"}
        </button>
      )}

      {interview && !interview.completed && (
        <div className="mt-6 space-y-4">
          <p className="font-medium">
            Q:{" "}
            {
              interview.questions[
                interview.currentQuestionIndex
              ]?.question
            }
          </p>

          <textarea
            value={currentAnswer}
            onChange={(e) => setCurrentAnswer(e.target.value)}
            className="w-full border rounded p-2"
            rows={4}
          />

          <button
            onClick={submitAnswer}
            className="px-4 py-2 bg-black text-white rounded"
          >
            Submit Answer
          </button>

          {aiMessage && (
            <p className="text-blue-600 text-sm">{aiMessage}</p>
          )}
        </div>
      )}

      {interview?.completed && (
        <div className="mt-6 space-y-3">
          <p className="font-semibold text-green-600">
            Interview Completed 🎉
          </p>
          <button
            onClick={getScore}
            className="px-4 py-2 bg-green-600 text-white rounded"
          >
            Get Score & Feedback
          </button>
        </div>
      )}

      {scoreData && (
        <div className="mt-6 space-y-4">
          <div>
            <p className="font-semibold">Overall Score</p>
            <p className="text-2xl font-bold">{scoreData.percent}%</p>
            <p className="text-sm text-gray-600">{scoreData.correct} / {scoreData.total} correct</p>

            <div className="w-full bg-gray-200 h-3 rounded mt-2">
              <div
                className="h-3 bg-green-500 rounded"
                style={{ width: `${scoreData.percent}%` }}
              />
            </div>
          </div>

          {improvements.length > 0 && (
            <div>
              <p className="font-semibold">Improvements</p>
              <ul className="list-disc list-inside text-sm text-gray-700">
                {improvements.map((imp, idx) => (
                  <li key={idx}>{imp}</li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <p className="font-semibold">Per-question feedback</p>
            <div className="space-y-3 mt-2">
              {interview.questions.map((q, idx) => (
                <div key={idx} className="p-3 border rounded">
                  <p className="font-medium">Q{idx + 1}: {q.question}</p>
                  <p className="text-sm">Your answer: {q.userAnswer || "—"}</p>
                  <p className="text-sm">AI feedback: {q.aiFeedback || "—"}</p>
                  <p className={`text-sm font-semibold ${q.isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                    {q.isCorrect ? 'Correct' : 'Incorrect'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MockInterview;
