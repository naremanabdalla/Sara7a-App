import jwt from "jsonwebtoken";
import {
  ACCESS_TOKEN_ADMIN_EXPIRATION,
  ACCESS_TOKEN_ADMIN_SECRET,
  ACCESS_TOKEN_USER_EXPIRATION,
  ACCESS_TOKEN_USER_SECRET,
  REFRESH_TOKEN_ADMIN_EXPIRATION,
  REFRESH_TOKEN_ADMIN_SECRET,
  REFRESH_TOKEN_USER_EXPIRATION,
  REFRESH_TOKEN_USER_SECRET,
} from "../../../config/config.service.js";
import { RoleEnum, SignatureEnum } from "../enums/user.enum.js";
import {v4 as uuidv4} from "uuid";

export const generateToken = ({ payload, secretKey, options }) => {
  return jwt.sign(payload, secretKey, options);
};

export const verifyTokens = ({ token, secretKey }) => {
  return jwt.verify(token, secretKey);
};
export const getSignature = ({ signatureLevel = SignatureEnum.User }) => {
  let signature = { accessSignature: undefined, refreshSignature: undefined };

  switch (signatureLevel) {
    case SignatureEnum.Admin:
      signature.accessSignature = ACCESS_TOKEN_ADMIN_SECRET;
      signature.refreshSignature = REFRESH_TOKEN_ADMIN_SECRET;
      break;

    case SignatureEnum.User:
      signature.accessSignature = ACCESS_TOKEN_USER_SECRET;
      signature.refreshSignature = REFRESH_TOKEN_USER_SECRET;
      break;
    default:
      signature.accessSignature = ACCESS_TOKEN_USER_SECRET;
      signature.refreshSignature = REFRESH_TOKEN_USER_SECRET;
      break;
  }
  return signature;
};

export const getNewLoginCredentials = async (user) => {
  const signature = await getSignature({
    signatureLevel:
      user.role != RoleEnum.ADMIN ? SignatureEnum.User : SignatureEnum.Admin,
  });
  const jwtid=uuidv4();
  const accessToken = generateToken({
    payload: { id: user._id },
    secretKey: signature.accessSignature,
    options: {
      expiresIn:
        user.role == RoleEnum.ADMIN
          ? Number(ACCESS_TOKEN_ADMIN_EXPIRATION)
          : Number(ACCESS_TOKEN_USER_EXPIRATION),
          jwtid
    },
  });
  const refreshToken = generateToken({
    payload: { id: user._id },
    secretKey: signature.refreshSignature,
     options: {
      expiresIn:
        user.role == RoleEnum.ADMIN
          ? Number(REFRESH_TOKEN_ADMIN_EXPIRATION)
          : Number(REFRESH_TOKEN_USER_EXPIRATION),
          jwtid
    },
  });
  return { accessToken, refreshToken };
};
