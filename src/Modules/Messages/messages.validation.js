import joi from "joi";
import { generalFeilds } from "../../Middlewares/validation.middleware.js";

export const sendMessageSchema = {
  body: joi.object({
    content: generalFeilds.content
  }),
  params: joi.object({
    receiverId: generalFeilds.id
  }),
};
export const toggleReadSchema = {
  params: joi.object({
    messageId: generalFeilds.id
  }),
};
export const toggleFavoriteSchema = {
  params: joi.object({
    messageId: generalFeilds.id
  }),
};
