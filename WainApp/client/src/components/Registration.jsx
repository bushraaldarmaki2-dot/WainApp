import { Alert, Button } from "reactstrap";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { FaArrowRight } from "react-icons/fa";
import { RegistrationValidation } from "../validations/RegistrationValidation";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { register, resetStatus } from "../features/userSlice";

const Registration = () => {
  const { isLoading, isError, message } = useSelector((state) => state.user);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleRegister = async (values, { resetForm }) => {
    dispatch(resetStatus());

    const result = await dispatch(register(values));

    if (register.fulfilled.match(result)) {
      resetForm();
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="wain-page">
      <div className="wain-phone">
        <div className="wain-header">
          <h4>Create Account</h4>
          <FaArrowRight />
        </div>

        <Formik
          initialValues={{ uname: "", email: "", phone: "", password: "" }}
          validationSchema={RegistrationValidation}
          onSubmit={handleRegister}
        >
          <Form>
            {isError && <Alert color="danger">{message}</Alert>}

            <label className="wain-label">Full name</label>
            <Field name="uname" type="text" placeholder="Enter full name" className="wain-input" />
            <ErrorMessage name="uname" component="p" className="wain-error" />

            <label className="wain-label">Email address</label>
            <Field name="email" type="email" placeholder="Enter email address" className="wain-input" />
            <ErrorMessage name="email" component="p" className="wain-error" />

            <label className="wain-label">Phone number</label>
            <Field name="phone" type="tel" placeholder="Enter 8 digit phone number" className="wain-input" />
            <ErrorMessage name="phone" component="p" className="wain-error" />

            <label className="wain-label">Password</label>
            <Field name="password" type="password" placeholder="Enter password" className="wain-input" />
            <ErrorMessage name="password" component="p" className="wain-error" />

            <Button type="submit" className="wain-button" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create Account"}
            </Button>
          </Form>
        </Formik>

        <div className="wain-switch">
          <span>Already have an account?</span> <Link to="/login">Log in</Link>
        </div>
      </div>
    </div>
  );
};

export default Registration;
