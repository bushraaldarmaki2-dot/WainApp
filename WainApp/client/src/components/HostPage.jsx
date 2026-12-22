import { useEffect, useState } from "react";
import { Button } from "reactstrap";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaRegEdit, FaStar } from "react-icons/fa";
import Pic from "./Pic";
import PageHeader from "./PageHeader";
import api from "../services/api";
import { logoutUser } from "../features/userSlice";
import { RatingLine, useRatings } from "./Stars";
import { experiences, findExperience, findHost, formatDate, initialsOf, interestTiles } from "../data/wainData";
import "../look.css";

// the host's own page (after Host Login), same look as the Chat with Host page
const HostPage = () => {
  const user = useSelector((state) => state.user.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  useRatings();

  const host = findHost(user.hostId);
  const mine = experiences.filter((e) => e.hostId === user.hostId);
  const paidCount = bookings.filter((b) => b.paid).length;

  // bookings made on my experiences
  useEffect(() => {
    api.get("/bookings/host")
      .then((res) => setBookings(res.data.bookings))
      .catch(() => setBookings([]));
  }, []);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/", { replace: true });
  };

  return (
    <div>
      <PageHeader title="Host Profile" back={false} />

      {/* host card */}
      <div className="look-card look-head">
        <div className="look-avatar">{initialsOf(user.uname)}</div>
        <div className="flex-grow-1">
          <strong>{user.uname}</strong>
          <small>
            {host ? host.role : "Local Host"}
            {host && (
              <>
                {" "}· <FaStar className="wain-star" /> {host.rating}
              </>
            )}
          </small>
        </div>
        <FaRegEdit className="wain-muted" />
      </div>

      {/* quick numbers */}
      <div className="look-chips">
        <span className="look-chip">{mine.length} experiences</span>
        <span className="look-chip">{bookings.length} bookings</span>
        <span className="look-chip">{paidCount} paid</span>
      </div>

      {host && <div className="look-bubble">{host.bio}</div>}

      <h6 className="wain-section">Skills &amp; Interests</h6>
      {host && (
        <div className="look-chips">
          {host.skills.map((s) => (
            <span key={s} className="look-chip">{s}</span>
          ))}
        </div>
      )}
      <div className="wain-tiles">
        {interestTiles.map((t) => (
          <div key={t.name} className="wain-tile">
            <Pic height={70} radius={10} image={t.image} emoji={t.emoji} colors={t.colors} />
            <span>{t.name}</span>
          </div>
        ))}
      </div>

      <h6 className="wain-section">My experiences</h6>
      {mine.map((e) => (
        <div key={e.id} className="look-row" onClick={() => navigate("/experiences/" + e.id)}>
          <div>
            <strong>{e.title}</strong>
            <small><RatingLine id={e.id} /></small>
          </div>
          <strong>{e.price} RO</strong>
        </div>
      ))}

      <h6 className="wain-section">Bookings on my experiences</h6>
      {bookings.length === 0 && <p className="wain-sub">No bookings yet.</p>}
      {bookings.map((b) => (
        <div key={b.id} className="look-card look-booking">
          <div className="look-top">
            <strong>{b.customer}</strong>
            <span className={"wain-status " + b.status}>{b.status}</span>
          </div>
          <div>{findExperience(b.experienceId).title}</div>
          <small>
            {formatDate(b.date)} · {b.time} · {b.guests} {b.guests === 1 ? "guest" : "guests"}
          </small>
          <div className="mt-1"><strong>{b.total} RO</strong> <small>· {b.paid ? "Paid" : "Not paid"}</small></div>
        </div>
      ))}

      <Button className="wain-button" onClick={handleLogout}>Log-Out</Button>
    </div>
  );
};

export default HostPage;
