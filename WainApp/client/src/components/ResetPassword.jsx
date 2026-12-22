import { Alert, Button } from "reactstrap";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { FaArrowLeft, FaLock } from "react-icons/fa";
import { ResetValidation } from "../validations/ResetValidation";
import { resetPassword, resetStatus } from "../features/userSlice";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import "../look.css";

const ResetPassword = () => {
  const { isLoading, isError, isSuccess, message } = useSelector((state) => state.user);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleReset = async (values, { resetForm }) => {
    dispatch(resetStatus());

    const result = await dispatch(resetPassword(values));

    if (resetPassword.fulfilled.match(result)) {
      resetForm();
      setTimeout(() => navigate("/login", { replace: true }), 1200);
    }
  };

  return (
    <div className="wain-page">
      <div className="wain-phone">
        {/* header: round back button + big title */}
        <div className="wain-page-header">
          <button type="button" className="wain-back" onClick={() => navigate("/login")} aria-label="Back">
            <FaArrowLeft />
          </button>
          <h4>Reset Password</h4>
        </div>

        {/* info card */}
        <div className="look-card look-info">
          <div className="look-avatar"><FaLock /></div>
          <div>
            <strong>Choose a new password</strong>
            <small>Enter your email and the new password you want to use.</small>
          </div>
        </div>

        <Formik
          initialValues={{ email: "", phone: "", password: "", confirmPassword: "" }}
          validationSchema={ResetValidation}
          onSubmit={handleReset}
        >
          <Form>
            {isError && <Alert color="danger">{message}</Alert>}
            {isSuccess && message === "Password reset" && (
              <Alert color="success">Password changed, going to login...</Alert>
            )}

            <div className="look-card look-form">
              <label>Email address</label>
              <Field name="email" type="email" placeholder="Enter email address" className="wain-input" />
              <ErrorMessage name="email" component="p" className="wain-error" />

              <label>Phone number</label>
              <Field name="phone" placeholder="Enter your 8-digit phone" className="wain-input" />
              <ErrorMessage name="phone" component="p" className="wain-error" />

              <label>New password</label>
              <Field name="password" type="password" placeholder="Enter new password" className="wain-input" />
              <ErrorMessage name="password" component="p" className="wain-error" />

              <label>Confirm password</label>
              <Field name="confirmPassword" type="password" placeholder="Confirm new password" className="wain-input" />
              <ErrorMessage name="confirmPassword" component="p" className="wain-error" />
            </div>

            <Button type="submit" className="wain-button" disabled={isLoading}>
              {isLoading ? "Resetting..." : "Reset"}
            </Button>
          </Form>
        </Formik>

        <div className="wain-switch">
          <Link to="/login">Back to login</Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
