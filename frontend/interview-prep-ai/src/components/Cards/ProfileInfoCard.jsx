// import React, { useContext } from "react";
// import { UserContext } from "../../context/userContext";
// import { useNavigate } from "react-router-dom";

// const ProfileInfoCard = () => {
//   const { user, clearUser } = useContext(UserContext);
//   const navigate = useNavigate();

//   const handleLogout = () => {
//     localStorage.clear();
//     clearUser();
//     navigate("/");
//   };
//   return (
//     user &&(
//     <div className="flex items-center">
//       <img src={user.profileImageUrl} alt="" className="w-11 h-11 bg-gray-300 rounded-full mr-3" />
//       <div>
//         <div className="text-[15px] text-black font-bold eading-3">{user.name || ""}</div>
//         <button className="text-amber-600 text-sm font-semibold cursor-pointer hover:underline" onClick={handleLogout}>
//           Logout
//         </button>
//       </div>
//     </div>
//     )
//   );
// };

// export default ProfileInfoCard;



import React, { useContext, useState, useEffect } from "react";
import { UserContext } from "../../context/userContext";
import { useNavigate } from "react-router-dom";

const ProfileInfoCard = () => {
  const { user, clearUser } = useContext(UserContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    clearUser();
    navigate("/");
  };

  if (!user) {
    return null;
  }
  const DEFAULT_AVATAR = "https://via.placeholder.com/80?text=User";
  const [imgSrc, setImgSrc] = useState(user.profileImageUrl || DEFAULT_AVATAR);

  useEffect(() => {
    setImgSrc(user.profileImageUrl || DEFAULT_AVATAR);
  }, [user.profileImageUrl]);

  const handleImageError = () => setImgSrc(DEFAULT_AVATAR);

  return (
    <div className="flex items-center">
      <img
        src={imgSrc}
        onError={handleImageError}
        alt={user.name || "Profile"}
        className="w-11 h-11 bg-gray-300 rounded-full mr-3 object-cover"
      />
      <div>
        <div className="text-[15px] text-black font-bold leading-3">
          {user.name || ""}
        </div>
        <button
          className="text-amber-600 text-sm font-semibold cursor-pointer hover:underline"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default ProfileInfoCard;

