import { useEffect, useRef, useState } from "react";
import { Button } from "reactstrap";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaTimes } from "react-icons/fa";
import api from "../services/api";
import { setLastId } from "../features/bookingSlice";

// where Thawani sends the customer back: mode "success" or "cancel"
const PaymentResult = ({ mode }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const ran = useRef(false);
  const [message, setMessage] = useState(mode === "success" ? "Checking your payment..." : "");

  useEffect(() => {
    if (mode !== "success" || ran.current) return;
    ran.current = true;

    const check = async () => {
      let pending = null;
      try {
        pending = JSON.parse(localStorage.getItem("pendingPayment"));
      } catch (error) {
        pending = null;
      }
      if (!pending) {
        setMessage("No payment was found.");
        return;
      }

      try {
        const response = await api.get("/payments/thawani/" + pending.sessionId);

        if (response.data.paid) {
          dispatch(setLastId(response.data.bookingId));
          localStorage.removeItem("pendingPayment");
          navigate("/confirmation", { replace: true });
        } else {
          setMessage("The payment was not completed.");
        }
      } catch (error) {
        setMessage("We could not check the payment. Please try again.");
      }
    };

    check();
  }, [mode, dispatch, navigate]);

  const isChecking = message === "Checking your payment...";

  return (
    <div className="text-center">
      {!isChecking && <div className="wain-check wain-check-bad"><FaTimes /></div>}
      <h4 className="mt-3">{mode === "cancel" ? "Payment cancelled" : isChecking ? "Please wait" : "Payment not completed"}</h4>
      <p className="wain-sub">{mode === "cancel" ? "You cancelled the payment. No money was taken." : message}</p>

      {!isChecking && (
        <>
          <Button className="wain-button" onClick={() => navigate("/bookings")}>My Bookings</Button>
          <Button className="wain-button" onClick={() => navigate("/home")}>Back to Home</Button>
        </>
      )}
    </div>
  );
};

export default PaymentResult;
