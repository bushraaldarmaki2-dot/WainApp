import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { FaChevronRight } from "react-icons/fa";
import { logoutUser } from "../features/userSlice";
import { initialsOf } from "../data/wainData";

const Profile = () => {
  const user = useSelector((state) => state.user.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/", { replace: true });
  };

  const items = [
    { label: "My Booking", to: "/bookings" },
    { label: "My Reviews", to: "/info/reviews" },
    { label: "Notifications", to: "/info/notifications" },
    { label: "Settings", to: "/info/settings" },
    { label: "Help & Support", to: "/info/help" },
  ];

  return (
    <div className="text-center">
      <h4 className="wain-title text-start">My Profile</h4>

      <div className="wain-avatar">{initialsOf(user.uname)}</div>
      <h5 className="mt-3 mb-0">{user.uname}</h5>
      <small className="wain-muted">{user.email}</small>

      <div className="wain-menu">
        {items.map((i) => (
          <Link key={i.label} to={i.to} className="wain-menu-item">
            <span>{i.label}</span>
            <FaChevronRight />
          </Link>
        ))}
        <button type="button" className="wain-menu-item" onClick={handleLogout}>
          <span>Log Out</span>
          <FaChevronRight />
        </button>
      </div>
    </div>
  );
};

export default Profile;
