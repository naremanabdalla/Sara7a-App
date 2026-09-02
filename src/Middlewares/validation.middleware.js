import joi from "joi";
import { BadRequestException } from "../Utils/response/error.response.js";
import {
  GenderEnum,
  ProveiderEnum,
  RoleEnum,
} from "../Utils/enums/user.enum.js";
import { Types } from "mongoose";

export const generalFeilds = {
  firstName: joi.string().alphanum().min(2).max(25).message({
    "any.required": "firstName is required",
    "string.min": "firstName must be at least 2 characters long",
    "string.max": "firstName must be at most 25 characters long",
  }),
  lastName: joi.string().alphanum().min(2).max(25).message({
    "string.min": "lastName must be at least 2 characters long",
    "string.max": "lastName must be at most 25 characters long",
  }),
  email: joi
    .string()
    .email({
      minDomainSegments: 2,
      maxDomainSegments: 5,
      tlds: { allow: ["com", "net", "org"] },
    })
    .message({
      "string.email": "Please enter a valid email address",
    }),
  password: joi.string().alphanum().message({
    "string.alphanum": "Password must be alphanumeric",
  }),
  confirmPassword: joi.ref("password"),
  phone: joi.string().pattern(/^(\+20|020|0)?1[0125][0-9]{8}$/),
  // id: joi.string().custom((value, helper) => {
  //   return (
  //     Types.ObjectId.isValid(value) || helper.message("Invalid ObjectId Format")
  //   );
  // }),
  gender: joi.string().valid(...Object.values(GenderEnum)),
  role: joi.string().valid(...Object.values(RoleEnum)),
  provider: joi.string().valid(...Object.values(ProveiderEnum)),
  DOB: joi.string().isoDate(),
  confirmEmail: joi.string().isoDate(),
  profilePic: joi.string(),
  coverPictures: joi.array().items(joi.string()),
  id: joi.string().custom((value, helper) => {
    return (
      Types.ObjectId.isValid(value) || helper.message("Invalid ObjectId Format")
    );
  }),
  otp: joi.string().pattern(/^\d{6}$/),
  content: joi.string().min(1).max(500).required().messages({
    "string.empty": "Message Cannot be empty",
    "string.max": "Message Cannot exceed 500 character",
  }),
};
export const validation = (schema) => {
  return (req, res, next) => {
    const validationErrors = [];
    for (const key of Object.keys(schema)) {
      {
        const validationResult = schema[key].validate(req[key], {
          abortEarly: false,
        });
        if (validationResult.error) {
          validationErrors.push({
            key,
            details: validationResult.error.details,
          });
        }
        if (validationErrors.length)
          throw BadRequestException("validationError", validationErrors);
        return next();
      }
    }
  };
};
