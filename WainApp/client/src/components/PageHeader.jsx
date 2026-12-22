import { FaArrowLeft } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const PageHeader = ({ title, back = true }) => {
  const navigate = useNavigate();

  return (
    <div className="wain-page-header">
      {back && (
        <button type="button" className="wain-back" onClick={() => navigate(-1)} aria-label="Back">
          <FaArrowLeft />
        </button>
      )}
      <h4>{title}</h4>
    </div>
  );
};

export default PageHeader;
