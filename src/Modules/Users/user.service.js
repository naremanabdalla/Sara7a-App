import jwt from "jsonwebtoken";
import { successResponse } from "../../Utils/response/success.response.js";
import {
  deleteOne,
  findById,
  findByIdAndUpdate,
  findOneAndUpdate,
  updateOne,
} from "../../DB/database.repository.js";
import UserModel from "../../DB/Modules/user.model.js";
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from "../../Utils/response/error.response.js";
import { ACCESS_TOKEN_USER_EXPIRATION } from "../../../config/config.service.js";
import { decrypt } from "../../Utils/security/encryption.security.js";
import {
  compareHash,
  generateHash,
} from "../../Utils/security/hash.security.js";
import { HashEnum } from "../../Utils/enums/security.enum.js";
import { RoleEnum } from "../../Utils/enums/user.enum.js";
export const getProfile = async (req, res) => {
  if (req.user.phone) req.user.phone = decrypt(req.user.phone);
  successResponse({
    res,
    status: 200,
    data: { ...req.user },
  });
};
export const updateProfilePic = async (req, res) => {
  const user = await findByIdAndUpdate({
    model: UserModel,
    id: req.user._id,
    update: { profilePic: req.file.finalPath },
  });

  successResponse({
    res,
    status: 200,
    data: { user },
  });
};
export const updateCoverPic = async (req, res) => {
  const user = await findByIdAndUpdate({
    model: UserModel,
    id: req.user._id,
    update: { coverPic: req.files?.map((file) => file.finalPath) },
  });

  successResponse({
    res,
    status: 200,
    data: { user },
  });
};

export const updatePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  console.log({ user: req.user });
  const isValidOldPassword = await compareHash({
    plaintext: oldPassword,
    ciphertext: req.user.password,
    algorithm: HashEnum.Argon2,
  });

  if (!isValidOldPassword) throw BadRequestException("Invalid Creidatianls");

  const hasedPassword = await generateHash({
    plaintext: newPassword,
    algorithm: HashEnum.Argon2,
  });

  await updateOne({
    model: UserModel,
    filter: { _id: req.user._id },
    update: { password: hasedPassword },
  });
  return successResponse({ res, message: "password updated successfully" });
};
export const freezAccount = async (req, res) => {
  const { userId } = req.params;
  const targetUserId = userId || req.user._id;

  if (
    targetUserId.toString() !== req.user._id.toString() &&
    req.user.role !== RoleEnum.ADMIN
  )
    throw ForbiddenException("You are not authorized to freez account");

  const updatedUser = await findOneAndUpdate({
    model: UserModel,
    filter: { _id: targetUserId, freezedAt: { $exists: false } },
    update: {
      freezedBy: req.user._id,
      freezedByRole: req.user.role,
      freezedAt: new Date(),
      $unset: { restoredBy: true, restoredAt: true },
    },
  });
  if (!updatedUser)
    throw NotFoundException("user not found or account is already frozen");
  return successResponse({
    res,
    message: "frozen successfully",
    statusCode: 200,
    data: { updatedUser },
  });
};
export const restoreAccount = async (req, res) => {
  const { userId } = req.params;
  const targetUserId = userId || req.user._id;

  const user = await findById({ model: UserModel, id: targetUserId });
  if (!user || !user.freezedAt)
    throw NotFoundException("user not found or account is not frozen");

  if (user.freezedByRole === RoleEnum.ADMIN) {
    if (req.user.role !== RoleEnum.ADMIN)
      throw ForbiddenException(
        "this account was frozen by an admin and only an admin can restore it",
      );
  } else {
    if (
      targetUserId.toString !== req.user._id.toString() &&
      req.user.role !== RoleEnum.ADMIN
    )
      throw ForbiddenException(
        "you are not authorized to restore this account",
      );
  }
  const updatedUser = await findOneAndUpdate({
    model: UserModel,
    filter: { _id: targetUserId },
    update: {
      restoredAt: new Date(),
      restoredBy: req.user._id,
      $unset: { freezedAt: true, freezedBy: true, freezedByRole: true },
    },
  });

  return successResponse({
    res,
    message: "restored successfully",
    statusCode: 200,
    data: { updatedUser },
  });
};

export const hardDelete = async (req, res) => {
  const { userId } = req.params;
  const results=await deleteOne({
    model:UserModel,
    filter:{
      _id:userId
    }
  })
  if(!results.deleteCount)throw NotFoundException("User Not Found")
  return successResponse({
    res,
    message: "user deleted successfully",
    statusCode: 200,
  });
};
