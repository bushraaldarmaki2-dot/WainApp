import { useParams } from "react-router-dom";
import PageHeader from "./PageHeader";

const pages = {
  reviews: { title: "My Reviews", text: "You have not written any reviews yet. After your experience, come back here to review it." },
  notifications: { title: "Notifications", text: "You have no new notifications." },
  settings: { title: "Settings", text: "Account settings will be added here." },
  help: { title: "Help & Support", text: "Need help? Ask in the Community tab or contact the Wain team." },
};

const InfoPage = () => {
  const { page } = useParams();
  const info = pages[page] || { title: "Wain", text: "Nothing here yet." };

  return (
    <div>
      <PageHeader title={info.title} />
      <p className="wain-p">{info.text}</p>
    </div>
  );
};

export default InfoPage;
