import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../context/userContext";
import Modal from "../components/Modal";
import CreateSessionForm from "./Home/CreateSessionForm";
import Login from "./Auth/Login";
import SignUp from "./Auth/SignUp";
import HERO_IMG from "../assets/hero-img.png";
import { FaUserCircle } from "react-icons/fa";

const LandingPage = () => {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();

  const [openAuthModal, setOpenAuthModal] = useState(false);
  const [currentPage, setCurrentPage] = useState("login");
  const [openStartModal, setOpenStartModal] = useState(false);
  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [profileDropdown, setProfileDropdown] = useState(false);

  const handleCTA = () => {
    if (!user) {
      setOpenAuthModal(true);
    } else {
      setOpenStartModal(true);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.reload();
  };

  const handleLoginSuccess = () => {
    setOpenAuthModal(false);
    setCurrentPage("login");
  };

  const handleSignUpSuccess = () => {
    setOpenAuthModal(false);
    setCurrentPage("login");
  };

  return (
    <>
      {/* === Header === */}
      <header className="fixed w-full top-0 z-50 backdrop-blur-md bg-white/70 shadow-md h-24 flex items-center">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-10 w-full">
          {/* Logo */}
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#FF9324] to-[#FCD760] animate-text-shine cursor-pointer">
            Interview Prep AI
          </h1>

          {/* User actions */}
          {user ? (
            <div className="flex items-center gap-4 relative">
              {/* Dashboard Button */}
              <button
                onClick={() => navigate("/dashboard")}
                className="px-5 py-2 rounded-full font-semibold bg-gradient-to-r from-[#FF9324] to-[#FCD760] text-white shadow-lg hover:scale-105 transform transition-transform"
              >
                Dashboard
              </button>

              {/* Profile Icon with Dropdown */}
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
          ) : (
            <button
              onClick={() => setOpenAuthModal(true)}
              className="px-6 py-2 rounded-full font-semibold bg-gradient-to-r from-[#FF9324] to-[#FCD760] text-white shadow-lg hover:scale-105 transform transition hover:brightness-110"
            >
              Login / Sign Up
            </button>
          )}
        </div>
      </header>

      {/* === Hero Section === */}
      <main className="flex flex-col md:flex-row justify-between items-center px-10 md:px-20 flex-grow mt-24">
        {/* Left Text */}
        <div className="w-full md:w-1/2 mb-10 md:mb-0">
          <h2 className="text-5xl md:text-6xl font-extrabold text-black leading-tight mb-6">
            Ace Interviews with <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF9324] to-[#FCD760] animate-text-shine">
              AI-Powered
            </span>{" "}
            Learning
          </h2>
          <p className="text-gray-700 text-lg md:text-xl mb-6">
            Get role-specific questions, expand answers when you need them,
            dive deeper into concepts, and organize everything your way.
            From preparation to mastery — your ultimate interview toolkit is here.
          </p>
          <button
            onClick={handleCTA}
            className="px-8 py-3 rounded-full font-semibold bg-gradient-to-r from-black to-gray-800 text-white hover:from-yellow-500 hover:to-yellow-300 transition transform hover:scale-105 shadow-lg"
          >
            Get Started
          </button>
        </div>

        {/* Right Image */}
        <div className="w-full md:w-1/2 flex justify-center">
          <img
            src={HERO_IMG}
            alt="Interview Dashboard Preview"
            className="rounded-3xl shadow-2xl w-[90%] hover:scale-105 transition-transform duration-500"
          />
        </div>
      </main>

      {/* === Features Section === */}
      <section className="bg-white py-16 px-10 md:px-20">
        <h3 className="text-3xl font-bold text-center mb-10">
          Why Choose Interview Prep AI?
        </h3>
        <div className="grid md:grid-cols-4 gap-8 text-center">
          {[
            {
              title: "Mock Interviews",
              description: "Practice live interviews with AI and get instant feedback.",
            },
            {
              title: "Smart Insights",
              description: "AI analyzes your answers and provides guidance to improve.",
            },
            {
              title: "Analytics",
              description: "Track your performance over time and see your growth.",
            },
            {
              title: "AI-Powered",
              description: "Personalized interview prep powered by advanced AI.",
            },
          ].map((feature, index) => (
            <div
              key={index}
              className="p-6 rounded-xl shadow-lg hover:shadow-2xl transition transform hover:-translate-y-2 bg-gradient-to-b from-white to-yellow-50"
            >
              <div className="w-12 h-12 bg-amber-100 rounded-full mx-auto mb-4 flex items-center justify-center font-bold text-xl text-amber-600">
                {feature.title.charAt(0)}
              </div>
              <h4 className="font-semibold text-lg mb-2">{feature.title}</h4>
              <p className="text-gray-600 text-sm">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* === Footer === */}
      <footer className="text-center py-6 text-sm text-gray-500 border-t border-gray-200">
        Made with ❤️ — Happy Coding!
      </footer>

      {/* === Auth Modal === */}
      <Modal
        isOpen={openAuthModal}
        onClose={() => {
          setOpenAuthModal(false);
          setCurrentPage("login");
        }}
        hideHeader
      >
        {currentPage === "login" ? (
          <Login 
            setCurrentPage={setCurrentPage}
            onLoginSuccess={handleLoginSuccess}
          />
        ) : (
          <SignUp 
            setCurrentPage={setCurrentPage}
            onSignUpSuccess={handleSignUpSuccess}
          />
        )}
      </Modal>

      {/* === Start-choice Modal for Get Started === */}
      <Modal
        isOpen={openStartModal}
        onClose={() => setOpenStartModal(false)}
        hideHeader
      >
        <div className="p-6 space-y-4">
          <h3 className="text-lg font-semibold">Get Started</h3>

          <button
            className="w-full border py-2 rounded hover:bg-gray-50 transition"
            onClick={() => {
              setOpenStartModal(false);
              navigate("/mock-interview");
            }}
          >
            Mock Interview
          </button>

          <button
            className="w-full bg-gradient-to-r from-[#FF9324] to-[#e99a4b] text-white py-2 rounded shadow hover:scale-105 transition transform"
            onClick={() => {
              setOpenStartModal(false);
              setOpenCreateModal(true);
            }}
          >
            Create Session
          </button>
        </div>
      </Modal>

      {/* === Create Session Modal === */}
      <Modal
        isOpen={openCreateModal}
        onClose={() => setOpenCreateModal(false)}
        hideHeader
      >
        <CreateSessionForm onSessionCreated={() => setOpenCreateModal(false)} />
      </Modal>
    </>
  );
};

export default LandingPage;