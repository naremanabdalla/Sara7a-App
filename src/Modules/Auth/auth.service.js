import { create, createOne, findOne } from "../../DB/database.repository.js";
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
import {
  generateToken,
  getNewLoginCredentials,
} from "../../Utils/tokens/tokens.js";
import { OAuth2Client } from "google-auth-library";
import { CLIENT_ID } from "../../../config/config.service.js";
import { ProveiderEnum } from "../../Utils/enums/user.enum.js";

export const signup = async (req, res) => {
  const { username, email, password, phone, role } = req.body;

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
        {
          username,
          email,
          password: hashPassword,
          phone: encryptedPhone,
          role,
        },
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
  const Token = await getNewLoginCredentials(user);

  return successResponse({
    res,
    status: 201,
    message: "User logged in successfully",
    data: { Token },
  });
};

export const refreshToken = async (req, res) => {
  const tokens = await getNewLoginCredentials(req.user);

  successResponse({
    res,
    statusCode: 200,
    data: { tokens: tokens.accessToken },
    message: "done",
  });
};

async function verifyGoogleAcount({ idToken }) {
  const client = new OAuth2Client();
  const ticket = await client.verifyIdToken({
    idToken,
    audience: CLIENT_ID,
  });
  const payload = ticket.getPayload();
  return payload;
}
export const loginWithGoogle = async (req, res) => {
    console.log("loginWithGoogle");

  const { idToken } = req.body;
  const { email, email_verified, given_name, family_name, picture } =
    await verifyGoogleAcount({ idToken });
  if (!email_verified) throw BadRequestException("Email not verified");

  const user = await findOne({ model: UserModel, filter: { email } });
  if (user) {
    if (user.provider === ProveiderEnum.GOOGLE) {
      const credentials = await getNewLoginCredentials(user);
      return successResponse({
        res,
        message: "Login Successfully",
        data: { credentials },
        statusCode: 200,
      });
    }
  }

  const newUser = await createOne({
    model: UserModel,
    data: [
      {
        firstName: given_name,
        lastName: family_name,
        email,
        profilePic: picture,
        provider: ProveiderEnum.GOOGLE,
      },
    ],
  });
  const credentials = await getNewLoginCredentials(newUser);
  return successResponse({
    res,
    message: "Login Successfully",
    data: { credentials },
    statusCode: 201,
  });
};
