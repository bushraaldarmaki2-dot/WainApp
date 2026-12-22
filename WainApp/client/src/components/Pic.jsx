import { useState } from "react";

// picture block: shows the photo when `image` loads, otherwise a colored block with an emoji
const Pic = ({ colors = ["#c9a66b", "#7a5a3a"], emoji, image, height = 150, radius = 14, className = "", children }) => {
  const [failed, setFailed] = useState(false);
  const showImage = image && !failed;

  return (
    <div
      className={"wain-pic " + className}
      style={{
        height,
        borderRadius: radius,
        background: `linear-gradient(150deg, ${colors[0]}, ${colors[1]})`,
      }}
    >
      {showImage ? (
        <img src={image} alt="" className="wain-pic-img" onError={() => setFailed(true)} />
      ) : (
        emoji && <span className="wain-pic-emoji">{emoji}</span>
      )}
      {children}
    </div>
  );
};

export default Pic;
