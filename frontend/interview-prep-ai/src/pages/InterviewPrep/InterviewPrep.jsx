import React, { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import moment from "moment";
import { AnimatePresence, motion } from "framer-motion";
import { LuCircleAlert, LuListCollapse, LuSave, LuCheck } from "react-icons/lu";
import { FaUserCircle } from "react-icons/fa";
import SpinnerLoader from "../../components/Loader/SpinnerLoader";
import { toast } from "react-hot-toast";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import RoleInfoHeader from "./components/RoleInfoHeader";
import axiosInstance from "../../utils/axiosinstance";
import { API_PATHS } from "../../utils/apiPaths";
import QuestionCard from "../../components/Cards/QuestionCard";
import Drawer from "../../components/Drawer";
import SkeletonLoader from "../../components/Loader/SkeletonLoader";
import AIResponsePreview from "./components/AIResponsePreview";
import { UserContext } from "../../context/userContext";

const InterviewPrep = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(UserContext);
  
  const [sessionData, setSessionData] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [openLearnMoreDrawer, setOpenLearnMoreDrawer] = useState(false);
  const [explanation, setExplanation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdateLoader, setIsUpdateLoader] = useState(false);
  const [isSaveLoader, setIsSaveLoader] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [profileDropdown, setProfileDropdown] = useState(false);

  // Fetch session details
  const fetchSessionDetailsById = async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.SESSION.GET_ONE(sessionId));
      if (response.data?.session) {
        // Sort questions: pinned first
        const sortedQuestions = response.data.session.questions?.sort(
          (a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0)
        );
        setSessionData({ ...response.data.session, questions: sortedQuestions });
        setIsSaved(response.data.session.isSaved || false);
      }
    } catch (error) {
      console.error("Error fetching session:", error);
      toast.error("Failed to load session");
    }
  };

  // Save session
  const saveSession = async () => {
    if (!sessionData || isSaved) {
      toast.success("✅ Session is already saved!");
      return;
    }

    try {
      setIsSaveLoader(true);
      toast.success("✅ Session saved successfully!");
      setIsSaved(true);
      setSessionData({ ...sessionData, isSaved: true });
    } catch (error) {
      console.error("Error confirming session save:", error);
      toast.error("Failed to save session");
    } finally {
      setIsSaveLoader(false);
    }
  };

  // Generate AI explanation
  const generateConceptExplanation = async (question) => {
    try {
      setErrorMsg("");
      setExplanation(null);
      setIsLoading(true);
      setOpenLearnMoreDrawer(true);

      const response = await axiosInstance.post(API_PATHS.AI.GENERATE_EXPLANATION, { question });
      if (response.data) setExplanation(response.data);
    } catch (error) {
      setExplanation(null);
      setErrorMsg("Failed to generate explanation. Try again later");
      console.error("Error generating explanation:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Pin/unpin question
  const toggleQuestionPinStatus = async (questionId) => {
    try {
      const response = await axiosInstance.post(API_PATHS.QUESTION.PIN(questionId));
      if (response.data?.success) {
        toast.success(response.data.question.isPinned ? "📌 Question pinned!" : "📌 Question unpinned!");
        // Update questions list with sorted questions from backend
        setSessionData((prev) => ({
          ...prev,
          questions: response.data.sessionQuestions,
        }));
      }
    } catch (error) {
      console.error("Error toggling pin:", error);
      toast.error("Failed to pin question");
    }
  };

  // Load more questions
  const uploadMoreQuestions = async () => {
    try {
      setIsUpdateLoader(true);

      const aiResponse = await axiosInstance.post(API_PATHS.AI.GENERATE_QUESTIONS, {
        role: sessionData?.role,
        experience: sessionData?.experience,
        topicsToFocus: sessionData?.topicsToFocus,
        numberOfQuestions: 10,
      });

      const generatedQuestions = Array.isArray(aiResponse.data?.questions)
        ? aiResponse.data.questions.map((q) => ({
            question: q.question || q,
            answer: q.answer || "",
          }))
        : [];

      if (!generatedQuestions.length) {
        toast.error("No questions generated.");
        return;
      }

      const response = await axiosInstance.post(API_PATHS.QUESTION.ADD_TO_SESSION, {
        sessionId,
        questions: generatedQuestions,
      });

      if (response.data) {
        toast.success("✅ Added More Q&A!");
        fetchSessionDetailsById();
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.message || "Something went wrong. Please try again.");
      toast.error("Failed to load more questions");
    } finally {
      setIsUpdateLoader(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.reload();
  };

  useEffect(() => {
    if (sessionId) fetchSessionDetailsById();
  }, [sessionId]);

  return (
    <DashboardLayout>
      {/* User Profile Dropdown - Fixed Top Right */}
      <div className="fixed top-4 right-4 z-50">
        <div className="relative">
          <button
            onClick={() => setProfileDropdown(!profileDropdown)}
            className="w-10 h-10 rounded-full bg-gradient-to-r from-[#FF9324] to-[#FCD760] flex items-center justify-center text-white text-xl shadow-md hover:scale-110 transition-transform"
          >
            <FaUserCircle />
          </button>

          {profileDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
              {/* User Name */}
              <div className="px-4 py-3 border-b border-gray-200">
                <p className="font-semibold text-gray-800 truncate">
                  {user?.name || "User"}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user?.email || ""}
                </p>
              </div>
              
              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 font-semibold text-gray-700 hover:bg-gradient-to-r from-[#FF9324] to-[#FCD760] hover:text-white transition-colors rounded-b-lg"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>


      <RoleInfoHeader
        role={sessionData?.role || ""}
        topicsToFocus={sessionData?.topicsToFocus || ""}
        experience={sessionData?.experience || "-"}
        questions={sessionData?.questions?.length || "-"}
        description={sessionData?.description || ""}
        lastUpdated={sessionData?.updatedAt ? moment(sessionData.updatedAt).format("Do MMM YYYY") : ""}
      />

      {/* Save Session Button */}
      <div className="container mx-auto px-4 md:px-0 pt-3 pb-2">
        <button
          className={`flex items-center gap-2 px-5 py-2 rounded font-medium text-sm transition-all ${
            isSaved
              ? "bg-green-100 text-green-700 border border-green-300"
              : "bg-blue-100 text-blue-700 border border-blue-300 hover:bg-blue-200"
          }`}
          onClick={saveSession}
          disabled={isSaveLoader || isSaved}
        >
          {isSaveLoader ? (
            <SpinnerLoader />
          ) : isSaved ? (
            <>
              <LuCheck className="text-lg" /> Session Saved
            </>
          ) : (
            <>
              <LuSave className="text-lg" /> Save Session
            </>
          )}
        </button>
      </div>

      {/* Interview Questions */}
      <div className="container mx-auto pt-4 pb-4 md:px-0">
        <h2 className="text-lg font-semibold color-black px-4 md:px-0">Interview Q & A</h2>
        <div className="grid grid-cols-12 gap-4 mt-5 mb-10 px-4 md:px-0">
          <div className={`col-span-12 ${openLearnMoreDrawer ? "md:col-span-7" : "md:col-span-8"}`}>
            <AnimatePresence>
              {sessionData?.questions?.length > 0 ? (
                sessionData.questions.map((data, index) => (
                  <motion.div
                    key={data._id || index}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.4, type: "spring", stiffness: 100, delay: index * 0.05, damping: 15 }}
                    layout
                    layoutId={`question-${data._id || index}`}
                  >
                    <QuestionCard
                      question={data?.question}
                      answer={data?.answer}
                      onLearnMore={() => generateConceptExplanation(data.question)}
                      isPinned={data?.isPinned}
                      onTogglePin={() => toggleQuestionPinStatus(data._id)}
                    />

                    {!isLoading && sessionData?.questions?.length === index + 1 && (
                      <div className="flex items-center justify-center mt-5">
                        <button
                          className="flex items-center gap-3 text-sm text-white font-medium bg-black px-5 py-2 mr-2 rounded text-nowrap cursor-pointer hover:bg-gray-800"
                          disabled={isLoading || isUpdateLoader}
                          onClick={uploadMoreQuestions}
                        >
                          {isUpdateLoader ? <SpinnerLoader /> : <LuListCollapse className="text-lg" />}
                          Load More Questions
                        </button>
                      </div>
                    )}
                  </motion.div>
                ))
              ) : (
                <div className="text-center text-gray-500 py-10">
                  No questions loaded yet. Click "Load More Questions" to generate.
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Drawer for AI Explanation */}
        <Drawer
          isOpen={openLearnMoreDrawer}
          onClose={() => setOpenLearnMoreDrawer(false)}
          title={!isLoading && explanation?.title}
        >
          {errorMsg && (
            <p className="flex gap-2 text-sm text-amber-600 font-medium">
              <LuCircleAlert className="mt-1" /> {errorMsg}
            </p>
          )}
          {isLoading && <SkeletonLoader />}
          {!isLoading && explanation && <AIResponsePreview content={explanation?.explanation} />}
        </Drawer>
      </div>
    </DashboardLayout>
  );
};

export default InterviewPrep;