import { useEffect } from "react";
import { Button } from "reactstrap";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import PageHeader from "./PageHeader";
import ThawaniPay from "./ThawaniPay";
import { cancelBooking, fetchBookings } from "../features/bookingSlice";
import { findExperience, formatDate } from "../data/wainData";

const MyBookings = () => {
  const { bookings, loaded } = useSelector((state) => state.booking);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(fetchBookings());
  }, [dispatch]);

  return (
    <div>
      <PageHeader title="My Bookings" />

      {!loaded && <p className="wain-sub">Loading...</p>}

      {loaded && bookings.length === 0 && (
        <>
          <p className="wain-sub">You have no bookings yet.</p>
          <Button className="wain-button" onClick={() => navigate("/explore")}>Explore experiences</Button>
        </>
      )}

      {bookings.map((b) => {
        const exp = findExperience(b.experienceId);
        return (
          <div key={b.id} className="wain-box">
            <div className="wain-row">
              <strong>{exp.title}</strong>
              <span className={"wain-status " + b.status}>{b.status}</span>
            </div>
            <small className="d-block wain-muted mt-1">
              {formatDate(b.date)} · {b.time} · {b.guests} {b.guests === 1 ? "guest" : "guests"}
            </small>
            <div className="wain-row mt-2">
              <strong>{b.total} RO · {b.paid ? "Paid" : "Not paid"}</strong>
              {b.status === "confirmed" && !b.paid && (
                <button type="button" className="wain-link-btn" onClick={() => dispatch(cancelBooking(b.id))}>
                  Cancel booking
                </button>
              )}
            </div>
            {b.status === "confirmed" && !b.paid && <ThawaniPay booking={b} className="wain-button mt-2" />}
          </div>
        );
      })}
    </div>
  );
};

export default MyBookings;
