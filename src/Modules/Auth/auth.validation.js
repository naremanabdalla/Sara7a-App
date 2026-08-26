import { generalFeilds } from "../../Middlewares/validation.middleware.js";
import joi from "joi";

export const signUpSchema = {
  body: joi.object({
    firstName: generalFeilds.firstName.required(),
    lastName: generalFeilds.lastName.required(),
    email: generalFeilds.email.required(),
    password: generalFeilds.password.required(),
    confirmPassword: joi.ref("password"),
    phone: generalFeilds.phone,
    // id: joi.string().custom((value, helper) => {
    //   return (
    //     Types.ObjectId.isValid(value) || helper.message("Invalid ObjectId Format")
    //   );
    // }),
    gender: generalFeilds.gender,
    role: generalFeilds.role,
    provider: generalFeilds.provider,
    DOB: generalFeilds.DOB,
    confirmEmail: generalFeilds.confirmEmail,
    profilePic: generalFeilds.profilePic,
    coverPictures: joi.array().items(joi.string()),
  }),
};
export const loginSchema = {
  body: joi.object({
    email: generalFeilds.email.required(),
    password: generalFeilds.password.required(),
  }),
};
export const confirmEmailSchema = {
  body: joi.object({
    email: generalFeilds.email.required(),
    otp: generalFeilds.otp,
  }),
};
export const resendOTPSchema = {
  body: joi.object({
    email: generalFeilds.email.required(),
  }),
};
export const forgetPassword = {
  body: joi.object({
    email: generalFeilds.email.required(),
  }),
};
export const resetPassword = {
  body: joi.object({
    email: generalFeilds.email.required(),
    otp: generalFeilds.otp,
    newPassword: generalFeilds.password,
    confirmPassword: joi.string().valid(joi.ref("newPassword")).required(),
  }),
};
