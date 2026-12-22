import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FaStar } from "react-icons/fa";
import { fetchRatings } from "../features/ratingSlice";

// read only stars (value 0 to 5)
export const Stars = ({ value = 0 }) => (
  <span className="wain-stars">
    {[1, 2, 3, 4, 5].map((n) => (
      <FaStar key={n} className={n <= Math.round(value) ? "on" : "off"} />
    ))}
  </span>
);

// stars + average + number of ratings of one experience, shown under the experience
export const RatingLine = ({ id }) => {
  const rating = useSelector((state) => state.ratings.byExperience[id]);

  if (!rating) return <span className="wain-muted">No ratings yet</span>;

  return (
    <span className="wain-rating">
      <Stars value={rating.average} /> <strong>{rating.average}</strong> ({rating.count})
    </span>
  );
};

// loads the ratings once when a page opens
export const useRatings = () => {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(fetchRatings());
  }, [dispatch]);
};
