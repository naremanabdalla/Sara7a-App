import { findById, findOne } from "../DB/database.repository.js";
import TokenModel from "../DB/Modules/token.model.js";
import UserModel from "../DB/Modules/user.model.js";
import { get, revokeTokenKey } from "../DB/resdis.service.js";
import { SignatureEnum, tokenTypeEnum } from "../Utils/enums/user.enum.js";
import {
  ForbiddenException,
  UnauthorizedException,
} from "../Utils/response/error.response.js";
import { getSignature, verifyTokens } from "../Utils/tokens/tokens.js";

export const decodedToken = async ({
  authorization,
  tokenType = tokenTypeEnum.Access,
}) => {
  const [Bearer, token] = authorization.split(" ") || [];

  let signature = await getSignature({
    signatureLevel:
      Bearer === "ADMIN"
        ? SignatureEnum.Admin
        : Bearer === "USER"
          ? SignatureEnum.User
          : new Error("Invalid Signature"),
  });

  const decoded = verifyTokens({
    token,
    secretKey:
      tokenType == tokenTypeEnum.Access
        ? signature.accessSignature
        : signature.refreshSignature,
  });

  const isRevoked = await get({
    Key: revokeTokenKey({ userId: decoded.id, jti: decoded.jti }),
  });
  if (isRevoked) throw UnauthorizedException({ message: "Token is revoke" });

  const user = await findById({ model: UserModel, id: decoded.id });
  if (!user) throw NotFoundException("user Not Found");

  if ((user.changeCredentialsTime?.getTime() || 0) > decoded.iat * 1000)
    throw UnauthorizedException({
      message: "Token is Expires you need to login again",
    });
  return { user, decoded };
};

export const authantication = ({ tokenType = tokenTypeEnum.Access }) => {
  return async (req, res, next) => {
    const { user, decoded } = await decodedToken({
      authorization: req.headers.authorization,
      tokenType,
    });
    // req={...req,user}
    req.user = user;
    req.decoded = decoded;
    return next();
  };
};

export const authorization = ({ accessRoles = [] }) => {
  return async (req, res, next) => {
    if (!accessRoles.includes(req.user.role))
      throw ForbiddenException("Unauthorized Access");
    return next();
  };
};
