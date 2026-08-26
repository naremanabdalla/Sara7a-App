import joi from "joi";
import { generalFeilds } from "../../Middlewares/validation.middleware.js";

export const updatePasswordSchema = {
  body: joi.object({
    oldPassword: generalFeilds.password,
    newPassword: generalFeilds.password,
    confirmPassword: joi.string().valid(joi.ref("newPassword")).required(),
  }),
};
export const freezSchema = {
  params: joi.object({
    userId: generalFeilds.id,
  }),
};
export const restoreSchema = {
  params: joi.object({
    userId: generalFeilds.id,
  }),
};
export const hardDeleteSchema = {
  params: joi.object({
    userId: generalFeilds.id,
  }),
};
