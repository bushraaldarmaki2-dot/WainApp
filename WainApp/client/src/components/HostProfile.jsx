import { Button } from "reactstrap";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import PageHeader from "./PageHeader";
import Pic from "./Pic";
import { findHost, experiences, interestTiles } from "../data/wainData";

// the host as a customer sees it
const HostProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const host = findHost(id);

  if (!host) return <Navigate to="/explore" replace />;
  const theirs = experiences.filter((e) => e.hostId === host.id);

  return (
    <div className="text-center">
      <PageHeader title="Host Profile" />

      <div className="wain-avatar">{host.initials}</div>
      <h5 className="mt-3 mb-0">{host.name}</h5>
      <small className="wain-muted">{host.role} · ★ {host.rating}</small>
      <p className="wain-p mt-2">{host.bio}</p>

      <h6 className="wain-section text-start">Skills &amp; Interests</h6>
      <div className="wain-pills">
        {host.skills.map((s) => (
          <span key={s} className="wain-pill static">{s}</span>
        ))}
      </div>
      <div className="wain-tiles">
        {interestTiles.map((t) => (
          <div key={t.name} className="wain-tile">
            <Pic height={70} radius={10} image={t.image} emoji={t.emoji} colors={t.colors} />
            <span>{t.name}</span>
          </div>
        ))}
      </div>

      <h6 className="wain-section text-start">Experiences by {host.name.split(" ")[0]}</h6>
      {theirs.map((e) => (
        <div key={e.id} className="wain-list-row" onClick={() => navigate("/experiences/" + e.id)}>
          <span>{e.title}</span>
          <strong>{e.price} RO</strong>
        </div>
      ))}

      <Button className="wain-button" onClick={() => navigate("/community")}>
        Open Community
      </Button>
    </div>
  );
};

export default HostProfile;
