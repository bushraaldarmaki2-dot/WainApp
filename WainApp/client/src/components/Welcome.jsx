import { Button } from "reactstrap";
import { FaArrowRight } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Pic from "./Pic";
import { welcomeImage } from "../data/wainData";

const Welcome = () => {
  const navigate = useNavigate();

  return (
    <div className="wain-page">
      <div className="wain-phone welcome-phone">
        <div className="welcome-text">
          <h1>Wain?</h1>
          <p>Discover Oman<br />with Locals</p>
        </div>

        <div className="welcome-image">
          <Pic height="100%" radius={0} image={welcomeImage} colors={["#6b8f5e", "#7a5a3a"]} />
        </div>

        <Button className="wain-button" onClick={() => navigate("/login")}>
          Get Started <FaArrowRight className="ms-2" />
        </Button>
      </div>
    </div>
  );
};

export default Welcome;
