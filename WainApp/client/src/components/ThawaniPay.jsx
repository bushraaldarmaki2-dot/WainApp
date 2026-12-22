import { useState } from "react";
import { Alert, Button, Spinner } from "reactstrap";
import api, { errorMessage } from "../services/api";

// opens the Thawani payment page for one booking (Thawani is the only payment method)
const ThawaniPay = ({ booking, className = "wain-button" }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePay = async () => {
    setLoading(true);
    setError("");
    try {
      // only the booking id is sent, the server knows the amount
      const response = await api.post("/payments/thawani", { bookingId: booking.id });

      // the page is left to open Thawani and reloaded when we come back
      localStorage.setItem("pendingPayment", JSON.stringify({ sessionId: response.data.sessionId }));
      window.location.href = response.data.payUrl;
    } catch (err) {
      setError(errorMessage(err, "Unable to start the payment"));
      setLoading(false);
    }
  };

  return (
    <>
      {error && <Alert color="danger" className="mt-3 mb-0">{error}</Alert>}
      <Button className={className} onClick={handlePay} disabled={loading}>
        {loading ? (
          <>
            <Spinner size="sm" className="me-2" />
            Opening Thawani...
          </>
        ) : (
          <>Pay {booking.total} RO with Thawani</>
        )}
      </Button>
    </>
  );
};

export default ThawaniPay;
