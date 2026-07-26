import jwt from "jsonwebtoken";
import { successResponse } from "../../Utils/response/success.response.js";
import { findById } from "../../DB/database.repository.js";
import UserModel from "../../DB/Modules/userModel.js";
import { NotFoundException } from "../../Utils/response/error.response.js";
import { ACCESS_TOKEN_USER_EXPIRATION } from "../../../config/config.service.js";
import { decrypt } from "../../Utils/security/encryption.security.js";

export const getProfile = async (req, res) => {
  if (req.user.phone) req.user.phone = decrypt(req.user.phone);
  successResponse({
    res,
    status: 200,
    data: { ...req.user },
  });
};
