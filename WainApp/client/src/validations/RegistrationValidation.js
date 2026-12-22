import * as yup from "yup";

export const RegistrationValidation = yup.object().shape({
  uname: yup
    .string()
    .trim()
    .required("name is required..")
    .min(3, "name must be at least 3 chars")
    .max(50, "name must be less than 50 chars"),

  email: yup
    .string()
    .required("email is required..")
    .email("Enter valid email.."),

  phone: yup
    .string()
    .required("phone number is required..")
    .matches(/^\d{8}$/, "phone must be 8 digits"),

  password: yup
    .string()
    .required("enter password..")
    .min(6, "password must be at least 6 chars")
    .max(30, "password must be less than 31 chars"),
});
