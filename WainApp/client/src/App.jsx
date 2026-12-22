import "./App.css";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import Welcome from "./components/Welcome";
import Login from "./components/Login";
import Registration from "./components/Registration";
import ResetPassword from "./components/ResetPassword";
import Layout from "./components/Layout";
import Home from "./components/Home";
import Explore from "./components/Explore";
import ExperienceDetails from "./components/ExperienceDetails";
import HostProfile from "./components/HostProfile";
import Booking from "./components/Booking";
import Confirmation from "./components/Confirmation";
import MyBookings from "./components/MyBookings";
import Community from "./components/Community";
import ChatWithHost from "./components/ChatWithHost";
import HostChat from "./components/HostChat";
import PaymentResult from "./components/PaymentResult";
import Profile from "./components/Profile";
import InfoPage from "./components/InfoPage";
import HostPage from "./components/HostPage";
import Admin from "./components/Admin";

// pages that need a logged in user
const Protected = () => {
  const user = useSelector((state) => state.user.user);
  return user.email ? <Outlet /> : <Navigate to="/login" replace />;
};

function App() {
  const user = useSelector((state) => state.user.user);
  const loggedIn = Boolean(user.email);
  const isAdmin = user.role === "admin";
  const isHost = user.role === "host";

  return (
    <BrowserRouter>
      <Routes>
        {/* before login */}
        <Route path="/" element={loggedIn ? <Navigate to="/home" replace /> : <Welcome />} />
        <Route path="/login" element={loggedIn ? <Navigate to="/home" replace /> : <Login />} />
        <Route path="/admin-login" element={loggedIn ? <Navigate to="/home" replace /> : <Login isAdmin />} />
        <Route path="/host-login" element={loggedIn ? <Navigate to="/host" replace /> : <Login isHost />} />
        <Route path="/register" element={<Registration />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route element={<Protected />}>
          {/* customer pages with the bottom navigation */}
          <Route element={<Layout nav="customer" />}>
            <Route path="/home" element={isAdmin ? <Navigate to="/admin" replace /> : isHost ? <Navigate to="/host" replace /> : <Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/experiences/:id" element={<ExperienceDetails />} />
            <Route path="/hosts/:id" element={<HostProfile />} />
            <Route path="/booking/:id" element={<Booking />} />
            <Route path="/payment/success" element={<PaymentResult mode="success" />} />
            <Route path="/payment/cancel" element={<PaymentResult mode="cancel" />} />
            <Route path="/confirmation" element={<Confirmation />} />
            <Route path="/bookings" element={<MyBookings />} />
            <Route path="/chat" element={<Navigate to="/community" replace />} />
            <Route path="/chat/:experienceId" element={<ChatWithHost />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/info/:page" element={<InfoPage />} />
          </Route>

          {/* host pages */}
          <Route element={<Layout nav="host" />}>
            <Route path="/host" element={isHost ? <HostPage /> : <Navigate to="/home" replace />} />
            <Route path="/host-chat" element={isHost ? <HostChat /> : <Navigate to="/home" replace />} />
          </Route>

          {/* community is a wide page without the phone frame */}
          <Route path="/community" element={<Community />} />
          <Route path="/host-community" element={isHost ? <Community /> : <Navigate to="/home" replace />} />

          {/* admin page */}
          <Route element={<Layout nav="none" />}>
            <Route path="/admin" element={isAdmin ? <Admin /> : <Navigate to="/home" replace />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
