import { Button } from "reactstrap";
import { FaSearch } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import Pic from "./Pic";
import { FaComments } from "react-icons/fa";
import { RatingLine, useRatings } from "./Stars";
import "../chat.css";
import { bannerImage, categoryTiles, experiences } from "../data/wainData";

const Home = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const top = experiences[3];
  useRatings();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate("/explore?q=" + encodeURIComponent(search));
  };

  return (
    <div>
      <h4 className="wain-title">Discover Oman</h4>

      <Pic height={190} image={bannerImage} emoji="🏜️" colors={["#e0a85a", "#a8672b"]} />

      <form className="wain-search" onSubmit={handleSearch}>
        <FaSearch />
        <input
          placeholder="Search for places or activities"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </form>

      <h6 className="wain-section">Experience the real Oman</h6>
      <div className="wain-tiles">
        {categoryTiles.map((c) => (
          <button key={c.name} type="button" className="wain-tile" onClick={() => navigate("/explore?cat=" + c.name)}>
            <Pic height={70} radius={10} image={c.image} emoji={c.emoji} colors={c.colors} />
            <span>{c.label}</span>
          </button>
        ))}
      </div>

      <h6 className="wain-section">Top Experiences</h6>
      <div className="wain-card-click" onClick={() => navigate("/experiences/" + top.id)}>
        <Pic height={140} image={top.image} emoji={top.emoji} colors={top.colors} />
        <div className="wain-card-body">
          <strong>{top.title}</strong>
          <small>
            <RatingLine id={top.id} /> · {top.place}
          </small>
          <button
            type="button"
            className="chat-btn sm"
            onClick={(ev) => {
              ev.stopPropagation();
              navigate("/chat/" + top.id);
            }}
          >
            <FaComments /> Chat with Host
          </button>
        </div>
      </div>

      <Button className="wain-button" onClick={() => navigate("/explore")}>
        Explore all experiences
      </Button>
    </div>
  );
};

export default Home;
