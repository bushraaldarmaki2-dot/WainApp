import { Button } from "reactstrap";
import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { FaStar } from "react-icons/fa";
import PageHeader from "./PageHeader";
import Pic from "./Pic";
import api from "../services/api";
import { FaComments } from "react-icons/fa";
import { RatingLine, Stars, useRatings } from "./Stars";
import "../chat.css";
import { findExperience, findHost, dates, formatDate } from "../data/wainData";

const ExperienceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const exp = findExperience(id);
  const [reviews, setReviews] = useState([]);
  useRatings();

  useEffect(() => {
    api.get("/feedback/" + id)
      .then((res) => setReviews(res.data.feedback))
      .catch(() => setReviews([]));
  }, [id]);

  if (!exp) return <Navigate to="/explore" replace />;
  const host = findHost(exp.hostId);

  return (
    <div>
      <PageHeader title="Experience Details" />

      <Pic height={190} image={exp.image} emoji={exp.emoji} colors={exp.colors} />

      <div className="wain-row mt-3">
        <h5 className="m-0">{exp.title}</h5>
        <strong>{exp.price} RO</strong>
      </div>
      <small className="wain-muted">
        <RatingLine id={exp.id} /> · {exp.place}
      </small>

      <p className="wain-p mt-3">{exp.about}</p>

      <h6 className="wain-section">About the Host</h6>
      <Link to={"/hosts/" + host.id} className="wain-host-card">
        <div className="wain-avatar sm">{host.initials}</div>
        <div>
          <strong>{host.name}</strong>
          <small className="d-block wain-muted">
            {host.role} · <FaStar className="wain-star" /> {host.rating}
          </small>
        </div>
      </Link>

      <h6 className="wain-section">Reviews</h6>
      {reviews.length === 0 && <p className="wain-sub">No reviews yet.</p>}
      {reviews.map((r, i) => (
        <div key={i} className="wain-box">
          <div className="wain-row">
            <strong>{r.uname}</strong>
            <Stars value={r.stars} />
          </div>
          {r.comment && <p className="wain-p m-0 mt-1">{r.comment}</p>}
          <small className="wain-muted">{formatDate(r.createdAt.slice(0, 10))}</small>
        </div>
      ))}

      <h6 className="wain-section">Available dates</h6>
      <div className="wain-pills">
        {dates.map((d) => (
          <span key={d} className="wain-pill static">{formatDate(d)}</span>
        ))}
      </div>

      <Button className="wain-button" onClick={() => navigate("/booking/" + exp.id)}>
        Book Now →
      </Button>
      <button type="button" className="chat-btn" onClick={() => navigate("/chat/" + exp.id)}>
        <FaComments /> Chat with {host.name.split(" ")[0]}
      </button>
    </div>
  );
};

export default ExperienceDetails;
