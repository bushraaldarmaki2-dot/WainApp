import { useEffect } from "react";
import { Button } from "reactstrap";
import { Navigate, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaCheck, FaCalendarAlt, FaClock, FaUsers, FaLock } from "react-icons/fa";
import { cancelBooking, fetchBookings } from "../features/bookingSlice";
import FeedbackBox from "./FeedbackBox";
import ThawaniPay from "./ThawaniPay";
import { findExperience, formatDate } from "../data/wainData";

const Confirmation = () => {
  const { bookings, lastId, loaded } = useSelector((state) => state.booking);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // reload from the database (the page can be opened again after the Thawani payment)
  useEffect(() => {
    dispatch(fetchBookings());
  }, [dispatch]);

  const booking = bookings.find((b) => b.id === lastId);
  if (!booking) return loaded ? <Navigate to="/home" replace /> : <p className="wain-sub">Loading...</p>;
  const exp = findExperience(booking.experienceId);

  const paid = booking.paid;
  const cancelled = booking.status === "cancelled";

  const handleCancel = async () => {
    const result = await dispatch(cancelBooking(booking.id));
    if (cancelBooking.fulfilled.match(result)) navigate("/bookings", { replace: true });
  };

  return (
    <div className="text-center">
      <div className="wain-check"><FaCheck /></div>
      <h4 className="mt-3">Booking Confirmed!</h4>
      <p className="wain-sub">Your {exp.title} is confirmed.</p>

      <FeedbackBox booking={booking} />

      <div className="wain-box text-start">
        <div className="wain-info"><FaCalendarAlt /> {formatDate(booking.date)}</div>
        <div className="wain-info"><FaClock /> {booking.time}</div>
        <div className="wain-info"><FaUsers /> {booking.guests} {booking.guests === 1 ? "Guest" : "Guests"}</div>
      </div>

      <Button className="wain-button" onClick={() => navigate("/bookings")}>View Booking Details</Button>
      {!cancelled && !paid && (
        <Button className="wain-button wain-danger" onClick={handleCancel}>Cancel booking</Button>
      )}
      <Button className="wain-button" onClick={() => navigate("/home")}>Back to Home</Button>

      {/* payment is the last step */}
      {!cancelled && (
        <div className="wain-thawani mt-4">
          <h5>{paid ? "Payment received" : "Pay with Thawani"}</h5>
          {paid ? (
            <p className="wain-sub m-0">Thank you, {booking.total} RO was paid with Thawani.</p>
          ) : (
            <>
              <p className="wain-sub">
                Complete your booking by paying on the secure Thawani page. You will come back here after you pay.
              </p>
              <div className="wain-total mx-3 mb-3">
                <span>Total to pay</span>
                <strong>{booking.total} RO</strong>
              </div>
              <div className="px-3">
                <ThawaniPay booking={booking} className="wain-button mt-0" />
              </div>
              <small className="wain-muted d-block mt-2"><FaLock /> Your payment is secure</small>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Confirmation;
