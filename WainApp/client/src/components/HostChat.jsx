import { useEffect, useRef, useState } from "react";
import { Alert } from "reactstrap";
import PageHeader from "./PageHeader";
import api, { errorMessage } from "../services/api";
import { findExperience, initialsOf } from "../data/wainData";
import { dayOf, timeOf } from "./ChatWithHost";
import "../look.css";
import "../chat.css";

// host messages: the customers who wrote about my experiences, tap one to reply
const HostChat = () => {
  const [threads, setThreads] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(null);       // { customerId, experienceId }
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const end = useRef(null);

  const load = async () => {
    try {
      const res = await api.get("/chats/host/inbox");
      setThreads(res.data.threads);
      setError("");
    } catch (err) {
      setError(errorMessage(err, "Unable to load the messages"));
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => {
    load();
    // look for new customer messages every 10 seconds
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, []);

  const current = open
    ? threads.find((t) => String(t.customerId) === open.customerId && t.experienceId === open.experienceId)
    : null;

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth" });
  }, [current?.messages.length]);

  const reply = async (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || !current) return;
    setSending(true);
    try {
      await api.post("/chats/host/reply", {
        customerId: String(current.customerId),
        experienceId: current.experienceId,
        text: t,
      });
      setText("");
      await load();
    } catch (err) {
      setError(errorMessage(err, "Unable to send the reply"));
    } finally {
      setSending(false);
    }
  };

  // ----- one conversation -----
  if (current) {
    const exp = findExperience(current.experienceId);
    let lastDay = "";
    return (
      <div className="chatw">
        <div className="wain-page-header">
          <button type="button" className="wain-back" onClick={() => setOpen(null)} aria-label="Back">←</button>
          <h4>Chat with Customer</h4>
        </div>

        <div className="look-card look-head">
          <div className="look-avatar">{initialsOf(current.customer)}</div>
          <div>
            <strong>{current.customer}</strong>
            <small>Customer</small>
          </div>
        </div>
        <div className="chatw-exp">
          <strong>{exp.title}</strong>
          <strong>{exp.price} RO</strong>
        </div>

        <div className="chatw-body">
          {current.messages.map((m, i) => {
            const day = dayOf(m.createdAt);
            const showDay = day !== lastDay;
            lastDay = day;
            return (
              <div key={i} style={{ display: "contents" }}>
                {showDay && <div className="chatw-day">{day}</div>}
                <div className={"chatw-bubble " + (m.from === "host" ? "me" : "them")}>
                  {m.text}
                  <small>{timeOf(m.createdAt)}</small>
                </div>
              </div>
            );
          })}
          <div ref={end} />
        </div>

        {error && <Alert color="danger" className="py-2 mb-2">{error}</Alert>}

        <form className="chatw-input" onSubmit={reply}>
          <input placeholder={"Reply to " + current.customer.split(" ")[0]} value={text} maxLength={500} onChange={(e) => setText(e.target.value)} />
          <button type="submit" disabled={sending}>Send</button>
        </form>
      </div>
    );
  }

  // ----- list of conversations -----
  return (
    <div>
      <PageHeader title="Messages" back={false} />

      {error && <Alert color="danger">{error}</Alert>}
      {!loaded && <p className="wain-sub">Loading...</p>}
      {loaded && threads.length === 0 && !error && (
        <p className="wain-sub">No messages yet. Customers can write to you from the Chat with Host button under your experiences.</p>
      )}

      {threads.map((t) => {
        const last = t.messages[t.messages.length - 1];
        const exp = findExperience(t.experienceId);
        return (
          <div
            key={String(t.customerId) + t.experienceId}
            className="inbox-row"
            onClick={() => setOpen({ customerId: String(t.customerId), experienceId: t.experienceId })}
          >
            <div className="look-avatar">{initialsOf(t.customer)}</div>
            <div className="inbox-main">
              <strong>{t.customer}</strong>
              <small>{exp.title}</small>
              <small>{last.from === "host" ? "You: " : ""}{last.text}</small>
            </div>
            <span className="inbox-time">{dayOf(last.createdAt) === "Today" ? timeOf(last.createdAt) : dayOf(last.createdAt)}</span>
          </div>
        );
      })}
    </div>
  );
};

export default HostChat;
