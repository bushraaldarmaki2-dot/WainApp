import { useEffect, useRef, useState } from "react";
import { Alert } from "reactstrap";
import { Navigate, useParams } from "react-router-dom";
import { FaStar } from "react-icons/fa";
import PageHeader from "./PageHeader";
import api, { errorMessage } from "../services/api";
import { findExperience, findHost, initialsOf } from "../data/wainData";
import "../look.css";
import "../chat.css";

const quick = ["What should I bring?", "Is it suitable for beginners?", "Where do we meet?", "How long does it take?"];

export const timeOf = (iso) =>
  new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

export const dayOf = (iso) => {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

// customer chats with the host of one experience (saved in the database)
const ChatWithHost = () => {
  const { experienceId } = useParams();
  const exp = findExperience(experienceId);
  const host = exp ? findHost(exp.hostId) : null;

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [openedAt] = useState(() => new Date().toISOString());
  const end = useRef(null);

  const load = async () => {
    try {
      const res = await api.get("/chats/" + experienceId);
      setMessages(res.data.messages);
    } catch (err) {
      setError(errorMessage(err, "Unable to load the chat"));
    }
  };

  useEffect(() => {
    load();
    // check for the host reply every 10 seconds
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, [experienceId]);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  if (!exp || !host) return <Navigate to="/explore" replace />;

  const send = async (value) => {
    const t = (value ?? text).trim();
    if (!t) return;
    setSending(true);
    try {
      const res = await api.post("/chats", { experienceId: exp.id, text: t });
      setMessages((list) => [...list, res.data.message]);
      setText("");
      setError("");
    } catch (err) {
      setError(errorMessage(err, "Unable to send the message"));
    } finally {
      setSending(false);
    }
  };

  const first = host.name.split(" ")[0];
  // greeting shown until the first message (not saved)
  const greeting = `Salam! I am ${first}, your guide for the ${exp.title}. Ask me anything before you book.`;

  let lastDay = "";

  return (
    <div className="chatw">
      <PageHeader title="Chat with Host" />

      <div className="look-card look-head">
        <div className="look-avatar">{host.initials}</div>
        <div>
          <strong>{host.name}</strong>
          <small>{host.role} · <FaStar className="wain-star" /> {host.rating}</small>
        </div>
      </div>

      <div className="chatw-exp">
        <strong>{exp.title}</strong>
        <strong>{exp.price} RO</strong>
      </div>

      <div className="chatw-body">
        {messages.length === 0 && (
          <>
            <div className="chatw-day">Today</div>
            <div className="chatw-bubble them">
              {greeting}
              <small>{timeOf(openedAt)}</small>
            </div>
          </>
        )}

        {messages.map((m, i) => {
          const day = dayOf(m.createdAt);
          const showDay = day !== lastDay;
          lastDay = day;
          return (
            <div key={i} style={{ display: "contents" }}>
              {showDay && <div className="chatw-day">{day}</div>}
              <div className={"chatw-bubble " + (m.from === "customer" ? "me" : "them")}>
                {m.text}
                <small>{timeOf(m.createdAt)}</small>
              </div>
            </div>
          );
        })}
        <div ref={end} />
      </div>

      {error && <Alert color="danger" className="py-2 mb-2">{error}</Alert>}

      <div className="chatw-chips">
        {quick.map((q) => (
          <button key={q} type="button" onClick={() => send(q)} disabled={sending}>{q}</button>
        ))}
      </div>

      <form className="chatw-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input placeholder={"Message " + first} value={text} maxLength={500} onChange={(e) => setText(e.target.value)} />
        <button type="submit" disabled={sending}>Send</button>
      </form>
    </div>
  );
};

export default ChatWithHost;
