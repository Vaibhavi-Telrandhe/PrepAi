import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Home/Dashboard";
import InterviewPrep from "./pages/InterviewPrep/InterviewPrep";
// import Navbar from "./components/layouts/Navbar"; // Import with correct path
import UserProvider from "./context/userContext";
import MockInterview from "./pages/MockInterview";

const App = () => {
  return (
    <UserProvider>
      <div>
        <Router>
          {/* <Navbar />  */}
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/interview-prep" element={<InterviewPrep />} />
            <Route path="/interview-prep/:sessionId" element={<InterviewPrep />} />
            <Route path="/mock-interview" element={<MockInterview />} />
            <Route path="/mock-interview/:sessionId" element={<MockInterview />} />
          </Routes>
        </Router>

        <Toaster
          toastOptions={{
            className: "",
            style: {
              fontSize: "13px",
            },
          }}
        />
      </div>
    </UserProvider>
  );
};

export default App;

