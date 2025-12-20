import React, { useContext, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import { UserContext } from "../../context/userContext";

const Navbar = () => {
  const location = useLocation();
  const { user } = useContext(UserContext);
  const [profileDropdown, setProfileDropdown] = useState(false);

  // hide dashboard link when viewing interview or mock-interview pages
  const hideNavOnPaths = ["/interview-prep", "/mock-interview"];
  const shouldHideDashboard = hideNavOnPaths.some((p) => location.pathname.startsWith(p));

  const handleLogout = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <div className="h-16 bg-white border border-b border-gray-200 flex items-center px-6 sticky top-0 z-30">
      <div className="container mx-auto flex items-center justify-between">

        {/* Website title linking to Dashboard */}
        <Link to="/">
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#FF9324] to-[#FCD760] animate-text-shine cursor-pointer">
            Interview Prep AI
          </h1>
        </Link>

        {/* Navigation links */}
        <nav className="flex items-center space-x-6">
          {!shouldHideDashboard && (
            <Link to="/dashboard" className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#FF9324] to-[#FCD760] animate-text-shine cursor-pointer">
              Dashboard
            </Link>
          )}
        </nav>

        {/* User Profile Dropdown */}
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
    </div>
  );
};

export default Navbar;