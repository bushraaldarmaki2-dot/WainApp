import { useNavigate, useSearchParams } from "react-router-dom";
import { FaSearch } from "react-icons/fa";
import PageHeader from "./PageHeader";
import Pic from "./Pic";
import { FaComments } from "react-icons/fa";
import { RatingLine, useRatings } from "./Stars";
import "../chat.css";
import { categories, experiences } from "../data/wainData";

const Explore = () => {
  const navigate = useNavigate();
  useRatings();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const cat = params.get("cat") || "All";
  const sort = params.get("sort") || "";

  const change = (key, value) => {
    const next = new URLSearchParams(params);
    if (value && value !== "All") next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const filtered = experiences.filter(
    (e) =>
      (cat === "All" || e.category === cat) &&
      (e.title + " " + e.place + " " + e.category).toLowerCase().includes(q.toLowerCase())
  );

  // sort by name (ascending / descending) or by price (ascending / descending)
  const sorters = {
    "name-asc": (a, b) => a.title.localeCompare(b.title),
    "name-desc": (a, b) => b.title.localeCompare(a.title),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
  };
  const list = sorters[sort] ? [...filtered].sort(sorters[sort]) : filtered;

  return (
    <div>
      <PageHeader title="Explore Experiences" />

      <div className="wain-search">
        <FaSearch />
        <input placeholder="Search by place or activity" value={q} onChange={(e) => change("q", e.target.value)} />
      </div>

      <div className="wain-pills">
        {["All", ...categories].map((c) => (
          <button key={c} type="button" className={"wain-pill" + (cat === c ? " active" : "")} onClick={() => change("cat", c)}>
            {c}
          </button>
        ))}
      </div>

      <div className="wain-sort">
        <label htmlFor="sort">Sort by</label>
        <select id="sort" value={sort} onChange={(e) => change("sort", e.target.value)}>
          <option value="">Default</option>
          <option value="name-asc">Name: A to Z (ascending)</option>
          <option value="name-desc">Name: Z to A (descending)</option>
          <option value="price-asc">Price: low to high (ascending)</option>
          <option value="price-desc">Price: high to low (descending)</option>
        </select>
      </div>

      {list.length === 0 && <p className="wain-sub">No experiences found.</p>}

      {list.map((e) => (
        <div key={e.id} className="wain-card-click" onClick={() => navigate("/experiences/" + e.id)}>
          <Pic height={110} image={e.image} emoji={e.emoji} colors={e.colors} />
          <div className="wain-card-body">
            <strong>{e.title}</strong>
            <small>
              <RatingLine id={e.id} /> · {e.place} · {e.price} RO
            </small>
            <button
              type="button"
              className="chat-btn sm"
              onClick={(ev) => {
                ev.stopPropagation();
                navigate("/chat/" + e.id);
              }}
            >
              <FaComments /> Chat with Host
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Explore;
