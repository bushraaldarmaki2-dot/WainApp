import * as yup from "yup";

export const ResetValidation = yup.object().shape({
  email: yup
    .string()
    .required("email is required..")
    .email("Enter valid email.."),

  password: yup
    .string()
    .required("enter new password..")
    .min(6, "password must be at least 6 chars")
    .max(30, "password must be less than 31 chars"),

  confirmPassword: yup
    .string()
    .required("confirm your password..")
    .oneOf([yup.ref("password")], "passwords do not match"),
});
