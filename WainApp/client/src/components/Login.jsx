import { Alert, Button, Spinner } from "reactstrap";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { FaArrowRight } from "react-icons/fa";
import { LoginValidation } from "../validations/LoginValidation";
import { login, resetStatus } from "../features/userSlice";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";

// isAdmin = true shows the "Admin Login" screen
const Login = ({ isAdmin = false, isHost = false }) => {
  const { isLoading, isError, message } = useSelector((state) => state.user);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = async (values, { resetForm }) => {
    dispatch(resetStatus());

    const result = await dispatch(login({ ...values, isAdmin, isHost }));

    if (login.fulfilled.match(result)) {
      resetForm();
      navigate(isHost ? "/host" : "/home", { replace: true });
    }
  };

  return (
    <div className="wain-page">
      <div className="wain-phone">
        <div className="wain-header">
          <h4>{isAdmin ? "Welcome Back!" : "Welcome Back!"}</h4>
          <FaArrowRight />
        </div>
        <p className="wain-sub">{isAdmin ? "Log in as admin" : isHost ? "Log in as host" : "Log in to continue"}</p>

        <Formik
          initialValues={{ email: "", password: "" }}
          validationSchema={LoginValidation}
          onSubmit={handleLogin}
        >
          {() => (
            <Form>
              {isError && <Alert color="danger">{message}</Alert>}

              <label className="wain-label">Email address</label>
              <Field name="email" type="email" placeholder="Enter email address" className="wain-input" />
              <ErrorMessage name="email" component="p" className="wain-error" />

              <label className="wain-label">Password</label>
              <Field name="password" type="password" placeholder="Enter password" className="wain-input" />
              <ErrorMessage name="password" component="p" className="wain-error" />

              {!isAdmin && !isHost && (
                <div className="wain-forgot">
                  <Link to="/reset-password">Forgot Password?</Link>
                </div>
              )}

              <Button type="submit" className="wain-button" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Spinner size="sm" className="me-2" />
                    Logging in...
                  </>
                ) : (
                  "Log in"
                )}
              </Button>
            </Form>
          )}
        </Formik>

        <div className="wain-switch">
          {!isAdmin && !isHost && (
            <>
              <span>New to Wain?</span> <Link to="/register">Create an account</Link>
              <div className="wain-role-links">
                <Link to="/admin-login">Admin</Link> · <Link to="/host-login">Host</Link>
              </div>
            </>
          )}
          {(isAdmin || isHost) && (
            <div className="wain-role-links">
              <Link to="/login">Back to local login</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
