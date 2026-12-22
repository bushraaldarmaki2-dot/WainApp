import { useState } from "react";
import { Alert, Button } from "reactstrap";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { FaCalendarAlt, FaClock, FaUsers, FaMinus, FaPlus } from "react-icons/fa";
import PageHeader from "./PageHeader";
import { createBooking } from "../features/bookingSlice";
import { findExperience, dates, times, formatDate } from "../data/wainData";

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const exp = findExperience(id);

  const [date, setDate] = useState(dates[0]);
  const [time, setTime] = useState(times[0]);
  const [guests, setGuests] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!exp) return <Navigate to="/explore" replace />;
  const total = exp.price * guests;

  // the booking is confirmed first, the payment is at the end of the next page
  const proceed = async () => {
    setLoading(true);
    setError("");
    const result = await dispatch(createBooking({ experienceId: exp.id, date, time, guests }));
    if (createBooking.fulfilled.match(result)) {
      navigate("/confirmation");
    } else {
      setError(result.payload || "Unable to confirm the booking");
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader title="Booking Details" />

      <div className="wain-box">
        <strong>{exp.title}</strong>
        <small className="d-block wain-muted">{exp.price} RO per person</small>
      </div>

      <label className="wain-label"><FaCalendarAlt className="me-2" />Date</label>
      <select className="wain-input" value={date} onChange={(e) => setDate(e.target.value)}>
        {dates.map((d) => (
          <option key={d} value={d}>{formatDate(d)}</option>
        ))}
      </select>

      <label className="wain-label"><FaClock className="me-2" />Time</label>
      <select className="wain-input" value={time} onChange={(e) => setTime(e.target.value)}>
        {times.map((t) => (
          <option key={t} value={t}>{t}</option>
        ))}
      </select>

      <label className="wain-label"><FaUsers className="me-2" />Guests</label>
      <div className="wain-stepper">
        <button type="button" onClick={() => setGuests(Math.max(1, guests - 1))}><FaMinus /></button>
        <span>{guests} {guests === 1 ? "Guest" : "Guests"}</span>
        <button type="button" onClick={() => setGuests(Math.min(10, guests + 1))}><FaPlus /></button>
      </div>

      <div className="wain-total">
        <span>Total</span>
        <strong>{total} RO</strong>
      </div>

      {error && <Alert color="danger" className="mt-3 mb-0">{error}</Alert>}

      <Button className="wain-button" onClick={proceed} disabled={loading}>
        {loading ? "Confirming..." : "Confirm Booking →"}
      </Button>
    </div>
  );
};

export default Booking;
