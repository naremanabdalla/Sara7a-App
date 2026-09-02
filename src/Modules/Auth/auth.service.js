import {
  create,
  createOne,
  findOne,
  findOneAndUpdate,
  updateOne,
} from "../../DB/database.repository.js";
import UserModel from "../../DB/Models/user.model.js";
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
import {
  ACCESS_TOKEN_ADMIN_EXPIRATION,
  CLIENT_ID,
} from "../../../config/config.service.js";
import { LogOutTypeEnum, ProveiderEnum } from "../../Utils/enums/user.enum.js";
import TokenModel from "../../DB/Models/token.model.js";
import { emailSubject, sendEmail } from "../../Utils/email/email.util.js";
import { generateOTP } from "../../Utils/tokens/generateOTP.utils.js";
import { emailEvents } from "../../Utils/events/email.events.js";
import { revokeTokenKey, set } from "../../DB/resdis.service.js";

export const signup = async (req, res) => {
  const { email, password, phone, role } = req.body;
  // const validationResults=signUpSchema.validate(req.body)
  // if(validationResults.error) throw BadRequestException("validation Error",validationResults.error)
  if (
    await findOne({
      model: UserModel,
      filter: { email },
    })
  )
    throw ConflictException("User already exists");
  const OTP = await generateOTP();
  const OTPHased = await generateHash({
    plaintext: OTP,
    algorithm: HashEnum.Argon2,
  });
  const OTPExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
  const hashPassword = await generateHash({
    plaintext: password,
    algorithm: HashEnum.Argon2,
  });

  emailEvents.emit("confirmEmail", {
    to: email,
    subject: emailSubject.confirmEmail,
    OTP,
  });
  const encryptedPhone = encrypt(phone);
  const user =
    (await createOne({
      model: UserModel,
      data: [
        {
          ...req.body,
          password: hashPassword,
          phone: encryptedPhone,
          confirmEmailOTP: OTPHased,
          confirmEmailOTPExpiresAt: OTPExpiresAt,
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

export const confirmEmail = async (req, res) => {
  const { email, otp } = req.body;

  const user = await findOne({
    model: UserModel,
    filter: {
      email,
      //   confirmEmailOTP: { $exists: true },
      // confirmEmail: { $exists: false },
    },
  });
  const isEmailConfirmed = user?.confirmEmail;
  if (isEmailConfirmed) BadRequestException("Email already confirmed");

  if (!user) NotFoundException("User Not Found");
  if (Date.now() > user.confirmEmailOTPExpiresAt.getTime()) {
    throw BadRequestException("OTP has expired");
  }
  const isMatch = await compareHash({
    plaintext: otp,
    ciphertext: user.confirmEmailOTP,
    algorithm: HashEnum.Argon2,
  });
  if (!isMatch) BadRequestException("Invalid OTP");
  await updateOne({
    model: UserModel,
    filter: { email },
    update: {
      confirmEmail: Date.now(),
      $unset: { confirmEmailOTP: true, confirmEmailOTPExpiresAt: true },
    },
  });
  return successResponse({
    res,
    status: 201,
    message: "User Confirmed successfully",
  });
};
export const resendOTP = async (req, res) => {
  const { email } = req.body;

  const user = await findOne({
    model: UserModel,
    filter: {
      email,
      confirmEmail: { $exists: false },
    },
  });

  if (!user) {
    throw NotFoundException("User Not Found");
  }

  const OTP = await generateOTP();

  const OTPHased = await generateHash({
    plaintext: OTP,
    algorithm: HashEnum.Argon2,
  });

  const OTPExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await updateOne({
    model: UserModel,
    filter: { email },
    update: {
      confirmEmailOTP: OTPHased,
      confirmEmailOTPExpiresAt: OTPExpiresAt,
    },
  });

  emailEvents.emit("confirmEmail", {
    to: email,
    subject: emailSubject.confirmEmail,
    OTP,
  });

  return successResponse({
    res,
    status: 200,
    message: "OTP resent successfully",
  });
};
export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await findOne({
    model: UserModel,
    filter: {
      email,
      // , confirmEmail: { $exists: true }
    },
    // select: "firstName lastName username email password",
  });

  const isEmailConfirmed = user?.confirmEmail;
  if (!isEmailConfirmed) BadRequestException("Please confirm your email first");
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
export const logout = async (req, res) => {
  const { flag } = req.body;

  let status = 200;
  switch (flag) {
    case LogOutTypeEnum.logout:
      await create({
        model: TokenModel,
        data: [
          {
            jti: req.decoded.jti,
            userId: req.user._id,
            expiresIn: Date.now() - req.decoded.exp,
          },
        ],
      });
      status = 201;
    case LogOutTypeEnum.logoutFromAll:
      await updateOne({
        model: UserModel,
        filter: { _id: req.user._id },
        update: { changeCredentialsTime: Date.now() },
      });
      status = 200;
  }
  return successResponse({
    res,
    message: "logout Successfully",
    statusCode: status,
  });
};

export const forgetPassword = async (req, res) => {
  const { email } = req.body;
  const otp = generateOTP();
  const hashedOtp = await generateHash({
    plaintext: otp,
    algorithm: HashEnum.Argon2,
  });
  const user = await findOneAndUpdate({
    model: UserModel,
    filter: {
      email,
      confirmEmail: { $exists: true },
      provider: ProveiderEnum.SYSTEM,
    },
    update: { forgetPasswordOTP: hashedOtp },
  });
  if (!user) throw NotFoundException("User Not Found");
  emailEvents.emit("forgetPassword", {
    to: email,
    subject: emailSubject.resetPassword,
    OTP: otp,
  });
  return successResponse({ res, message: "check Your Email" });
};
export const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;
  const user = await findOne({
    model: UserModel,
    filter: {
      email,
      provider: ProveiderEnum.SYSTEM,
      confirmEmail: { $exists: true },
      forgetPasswordOTP: { $exists: true },
    },
  });
  if (!user) throw NotFoundException("User Not Found");
  const isValidOtp = await compareHash({
    plaintext: otp,
    ciphertext: user.forgetPasswordOTP,
    algorithm: HashEnum.Argon2,
  });
  if (!isValidOtp) throw BadRequestException("invalid OTP");

  const hasedNewPassword = await generateHash({
    plaintext: newPassword,
    algorithm: HashEnum.Argon2,
  });

  await updateOne({
    model: UserModel,
    filetr: { email },
    update: { password: hasedNewPassword, $unset: { forgetPasswordOTP: true } },
  });
  return successResponse({ res, message: "Password Reset Successfully" });
};
export const logoutWithRedis = async (req, res) => {
  await set({
    key: revokeTokenKey({ userId: req.user._id, jti: req.decoded.jti }),
    value: req.decoded.jti,
    ttl: req.decoded.iat + ACCESS_TOKEN_ADMIN_EXPIRATION,
  });

  return successResponse({
    res,
    message: "LogOut Successfully",
    statusCode: 200,
  });
};
