import { ACCESS_TOKEN_EXPIRATION, ACCESS_TOKEN_SECRET } from "../../../config/config.service.js";
import { createOne, findOne } from "../../DB/database.repository.js";
import UserModel from "../../DB/Modules/userModel.js";
import { HashEnum } from "../../Utils/enums/security.enum.js";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "../../Utils/response/error.response.js";
import { successResponse } from "../../Utils/response/success.response.js";
import { decrypt, encrypt } from "../../Utils/security/encryption.security.js";
import {
  compareHash,
  generateHash,
} from "../../Utils/security/hash.security.js";
import jwt from "jsonwebtoken";
export const signup = async (req, res) => {
  const { username, email, password, phone } = req.body;

  if (
    await findOne({
      model: UserModel,
      filter: { email },
    })
  )
    throw ConflictException("User already exists");
  const hashPassword = await generateHash({
    plaintext: password,
    algorithm: HashEnum.Argon2,
  });
  const encryptedPhone = encrypt(phone);
  const user =
    (await createOne({
      model: UserModel,
      data: [
        { username, email, password: hashPassword, phone: encryptedPhone },
      ],
    })) || [];
  return successResponse({
    res,
    status: 201,
    message: "User created successfully",
    data: user,
  });
};
export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await findOne({
    model: UserModel,
    filter: { email },
    // select: "firstName lastName username email password",
  });
  if (!user) NotFoundException("Invalid email or password");
  const isMatch = await compareHash({
    plaintext: password,
    ciphertext: user.password,
    algorithm: HashEnum.Argon2,
  });
  if (!isMatch) BadRequestException("Invalid credentials");
  if (user.phone) user.phone = decrypt(user.phone);
  const token = jwt.sign({ id: user._id }, ACCESS_TOKEN_SECRET, {
    expiresIn: Number(ACCESS_TOKEN_EXPIRATION), // 1 hour
    audience:["web","mobile"],
    issuer:"Sara7aApp",
    subject:"userAuth",
  });
  return successResponse({
    res,
    status: 201,
    message: "User logged in successfully",
    data: { token },
  });
};
