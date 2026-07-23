import jwt from "jsonwebtoken";
import { ACCESS_TOKEN_SECRET } from "../../../config/config.service.js";
import { successResponse } from "../../Utils/response/success.response.js";
import { findById } from "../../DB/database.repository.js";
import UserModel from "../../DB/Modules/userModel.js";
import { NotFoundException } from "../../Utils/response/error.response.js";

export const getProfile = async (req, res) => {
  const { authorization } = req.headers;

  const payload = jwt.verify(authorization, ACCESS_TOKEN_SECRET);

  const user = await findById({ model: UserModel, id: payload.id });

  if (!user) throw NotFoundException("User not found");
  successResponse({
    res,
    status: 200,
    data: { user },
  });
};
