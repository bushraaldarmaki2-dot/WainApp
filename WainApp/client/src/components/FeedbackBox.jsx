import { useState } from "react";
import { Alert, Button } from "reactstrap";
import { useDispatch } from "react-redux";
import { FaStar } from "react-icons/fa";
import api, { errorMessage } from "../services/api";
import { fetchRatings } from "../features/ratingSlice";

// feedback after a booking: stars are required, the comment is optional
const FeedbackBox = ({ booking }) => {
  const dispatch = useDispatch();
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (stars === 0) {
      setError("please choose the stars");
      return;
    }
    setLoading(true);
    try {
      await api.post("/feedback", {
        experienceId: booking.experienceId,
        bookingId: booking.id,
        stars,
        comment,
      });
      setSent(true);
      setError("");
      dispatch(fetchRatings());
    } catch (err) {
      setError(errorMessage(err, "Unable to send the feedback"));
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="wain-box wain-feedback text-center">
        <strong>Thank you for your feedback!</strong>
        <div className="mt-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <FaStar key={n} className={"wain-big-star " + (n <= stars ? "on" : "off")} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="wain-box wain-feedback text-start">
      <strong>How was your booking?</strong>
      <small className="d-block wain-muted mb-2">Rate it with stars (required)</small>

      <div className="wain-star-pick">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={n + " stars"}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onClick={() => setStars(n)}
          >
            <FaStar className={"wain-big-star " + (n <= (hover || stars) ? "on" : "off")} />
          </button>
        ))}
      </div>

      <textarea
        className="wain-feedback-text"
        rows={3}
        maxLength={300}
        placeholder="Write a comment (optional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />

      {error && <Alert color="danger" className="py-2 mb-2">{error}</Alert>}

      <Button className="wain-button mt-0" onClick={handleSubmit} disabled={loading}>
        {loading ? "Sending..." : "Send feedback"}
      </Button>
    </div>
  );
};

export default FeedbackBox;
