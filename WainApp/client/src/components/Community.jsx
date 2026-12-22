import { useEffect, useState } from "react";
import { Alert, Button } from "reactstrap";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaHome, FaUser, FaSignOutAlt, FaMapMarkerAlt, FaTrash } from "react-icons/fa";
import api, { errorMessage } from "../services/api";
import { logoutUser } from "../features/userSlice";
import { initialsOf } from "../data/wainData";

const MAX = 300;

// "5 min ago" style time
const timeAgo = (iso) => {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return mins + " min ago";
  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours + (hours === 1 ? " hour ago" : " hours ago");
  const days = Math.floor(hours / 24);
  return days + (days === 1 ? " day ago" : " days ago");
};

const exactTime = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit",
  });

// small OpenStreetMap map with a marker (no key needed)
const MapView = ({ lat, lon }) => {
  const d = 0.008;
  const src =
    `https://www.openstreetmap.org/export/embed.html?bbox=${lon - d},${lat - d / 2},${lon + d},${lat + d / 2}` +
    `&layer=mapnik&marker=${lat},${lon}`;
  return (
    <div className="comm-map">
      <iframe title="location" src={src} loading="lazy" />
      <a href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`} target="_blank" rel="noreferrer">
        View larger map
      </a>
    </div>
  );
};

// community page: profile card, feed with live location posts, recently active users
const Community = () => {
  const user = useSelector((state) => state.user.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isHostArea = window.location.pathname.startsWith("/host");

  const [posts, setPosts] = useState([]);
  const [message, setMessage] = useState("");
  const [coords, setCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const loadPosts = async () => {
    try {
      const response = await api.get("/posts");
      setPosts(response.data.posts);
      setError("");
    } catch (err) {
      setError(errorMessage(err, "Unable to load the posts"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
    // refresh every 20 seconds so posts from others appear
    const timer = setInterval(loadPosts, 20000);
    return () => clearInterval(timer);
  }, []);

  // Live Location button: ask the browser for the position, click again to remove it
  const toggleLocation = () => {
    if (coords) {
      setCoords(null);
      return;
    }
    if (!navigator.geolocation) {
      setError("Your browser does not support location");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        setLocating(false);
        setError("");
      },
      () => {
        setLocating(false);
        setError("Allow the location in your browser to share it");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      setError("write a message first");
      return;
    }
    setSending(true);
    try {
      const response = await api.post("/posts", { message, ...(coords || {}) });
      setPosts((list) => [response.data.post, ...list]);
      setMessage("");
      setCoords(null);
      setError("");
    } catch (err) {
      setError(errorMessage(err, "Unable to add the post"));
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete("/posts/" + id);
      setPosts((list) => list.filter((p) => p.postId !== id));
    } catch (err) {
      setError(errorMessage(err, "Unable to delete the post"));
    }
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/", { replace: true });
  };

  // each user once, with the time of the latest post
  const recent = [];
  posts.forEach((p) => {
    if (!recent.find((r) => r.userId === p.userId)) recent.push(p);
  });

  return (
    <div className="comm-page">
      {/* top bar */}
      <header className="comm-nav">
        <div>
          <div className="comm-brand">Wain</div>
          <div className="comm-tag">SHARE . CONNECT</div>
        </div>
        <div className="comm-icons">
          <button type="button" className="active" aria-label="Home" onClick={() => navigate(isHostArea ? "/host" : "/home")}><FaHome /></button>
          <button type="button" aria-label="Profile" onClick={() => navigate(isHostArea ? "/host" : "/profile")}><FaUser /></button>
          <button type="button" aria-label="Log out" onClick={handleLogout}><FaSignOutAlt /></button>
        </div>
      </header>

      <div className="comm-grid">
        {/* left: profile */}
        <aside className="comm-card comm-profile">
          <div className="comm-cover" />
          <div className="comm-avatar">{initialsOf(user.uname)}</div>
          <h4>{user.uname}</h4>
          <small>{user.email}</small>
          <Button className="comm-btn-gray" onClick={() => navigate(isHostArea ? "/host" : "/profile")}>
            <FaUser className="me-2" /> MY PROFILE
          </Button>
        </aside>

        {/* middle: composer + feed */}
        <main>
          <form className="comm-card comm-compose" onSubmit={handlePost}>
            <div className="comm-banner">Share. Connect.</div>

            <div className="comm-compose-row">
              <div className="comm-avatar sm">{initialsOf(user.uname)}</div>
              <input
                placeholder="Whats on your mind.."
                value={message}
                maxLength={MAX}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <div className="comm-compose-foot">
              <button type="button" className={"comm-loc" + (coords ? " on" : "")} onClick={toggleLocation} disabled={locating}>
                <FaMapMarkerAlt />
                {locating ? "Getting location..." : coords ? "Location added (tap to remove)" : "Live Location"}
              </button>
              <Button type="submit" className="comm-post-btn" disabled={sending}>
                {sending ? "..." : "POST"}
              </Button>
            </div>
          </form>

          {error && <Alert color="danger">{error}</Alert>}
          {loading && <div className="comm-card comm-empty">Loading posts...</div>}
          {!loading && posts.length === 0 && !error && <div className="comm-card comm-empty">No posts yet. Be the first to post!</div>}

          {posts.map((p) => {
            const mine = String(p.userId) === String(user._id);
            return (
              <article key={p.postId} className="comm-card comm-post">
                <div className="comm-post-head">
                  <div className="comm-avatar sm">{initialsOf(p.uname)}</div>
                  <div className="flex-grow-1">
                    <strong>{p.uname}</strong>
                    <small>{timeAgo(p.createdAt)} · {exactTime(p.createdAt)}</small>
                  </div>
                  {(mine || user.role === "admin") && (
                    <button type="button" className="comm-del" onClick={() => handleDelete(p.postId)} aria-label="Delete post">
                      <FaTrash />
                    </button>
                  )}
                </div>
                <p className="comm-text">{p.message}</p>
                {p.latitude != null && p.longitude != null && <MapView lat={p.latitude} lon={p.longitude} />}
              </article>
            );
          })}
        </main>

        {/* right: recently active */}
        <aside className="comm-card comm-recent">
          <h5>Recently active</h5>
          {recent.length === 0 && <small className="wain-muted">Nobody yet</small>}
          {recent.slice(0, 8).map((r) => (
            <div key={r.userId} className="comm-recent-row">
              <div className="comm-avatar sm">{initialsOf(r.uname)}</div>
              <div>
                <strong>{r.uname}</strong>
                <small>Posted {timeAgo(r.createdAt)}</small>
              </div>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
};

export default Community;
