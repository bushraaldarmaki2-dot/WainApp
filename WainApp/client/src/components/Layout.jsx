import { NavLink, Outlet } from "react-router-dom";
import { FaHome, FaUsers, FaUser, FaComments } from "react-icons/fa";

// the phone frame with the bottom navigation bar
const links = {
  customer: [
    { to: "/home", icon: <FaHome />, label: "Home" },
    { to: "/community", icon: <FaUsers />, label: "Community" },
    { to: "/profile", icon: <FaUser />, label: "Profile" },
  ],
  host: [
    { to: "/host", icon: <FaUser />, label: "Profile" },
    { to: "/host-chat", icon: <FaComments />, label: "Messages" },
    { to: "/host-community", icon: <FaUsers />, label: "Community" },
  ],
  none: [],
};

const Layout = ({ nav = "customer" }) => (
  <div className="wain-page">
    <div className="wain-phone wain-app">
      <div className="wain-scroll">
        <Outlet />
      </div>

      {links[nav].length > 0 && (
        <nav className="wain-nav">
          {links[nav].map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => "wain-nav-item" + (isActive ? " active" : "")}>
              {l.icon}
              <span>{l.label}</span>
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  </div>
);

export default Layout;
