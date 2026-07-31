import { findById } from "../DB/database.repository.js";
import UserModel from "../DB/Modules/userModel.js";
import { SignatureEnum, tokenTypeEnum } from "../Utils/enums/user.enum.js";
import { ForbiddenException } from "../Utils/response/error.response.js";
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

  const user = await findById({ model: UserModel, id: decoded.id });
  if (!user) throw NotFoundException("user Not Found");
  return { user, decoded };
};

export const authantication = ({ tokenType = tokenTypeEnum.Access }) => {
  return async (req, res, next) => {
    const { user, decoded } = await decodedToken({
      authorization: req.headers.authorization,
      tokenType,
    })
    // req={...req,user}
    req.user=user;
    req.decoded=decoded
    return next();
  };
};


export const authorization = ({accessRoles=[] }) => {
  return async (req, res, next) => {
    if(!accessRoles.includes(req.user.role))
      throw ForbiddenException("Unauthorized Access")
return next();
  };
};
