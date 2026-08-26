import { Router } from "express";
import * as userService from "./user.service.js";
import {
  authantication,
  authorization,
} from "../../Middlewares/authntication.middleware.js";
import { RoleEnum, tokenTypeEnum } from "../../Utils/enums/user.enum.js";
import {
  fileValidation,
  localFileUpload,
} from "../../Utils/multer/local.multer.js";
import { checkMagicNumber } from "../../Utils/multer/magicNum.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as userValidation from "../Users/user.validation.js"

const router = Router();

export default router;

router.get(
  "/profile",
  authantication({ tokenType: tokenTypeEnum.Access }),
  authorization({ accessRoles: [RoleEnum.USER] }),
  userService.getProfile,
);

router.patch(
  "/upload-file",
  authantication({ tokenType: tokenTypeEnum.Access }),
  authorization({ accessRoles: [RoleEnum.USER] }),
  localFileUpload({
    customPath: "user",
    validation: [...fileValidation.documents, ...fileValidation.images],
  }).array("attachments",5),
  checkMagicNumber,
  userService.updateProfilePic,
);
router.patch(
  "/cover-upload-file",
  authantication({ tokenType: tokenTypeEnum.Access }),
  authorization({ accessRoles: [RoleEnum.USER] }),
  localFileUpload({
    customPath: "user",
    validation: [...fileValidation.images, ...fileValidation.documents],
  }).array("attachments",5),
  checkMagicNumber,
  userService.updateCoverPic,
);
router.patch(
  "/update-password",
  authantication({ tokenType: tokenTypeEnum.Access }),
  authorization({ accessRoles: [RoleEnum.USER] }),
  validation(userValidation.updatePasswordSchema),
  userService.updatePassword,
);
router.patch(
  "{/:userId}/freez-account",
  authantication({ tokenType: tokenTypeEnum.Access }),
  authorization({ accessRoles: [RoleEnum.USER,RoleEnum.ADMIN] }),
  validation(userValidation.freezSchema),
  userService.freezAccount,
);
router.patch(
  "{/:userId}/restore-account",
  authantication({ tokenType: tokenTypeEnum.Access }),
  authorization({ accessRoles: [RoleEnum.USER,RoleEnum.ADMIN] }),
  validation(userValidation.restoreSchema),
  userService.restoreAccount,
);
router.patch(
  "/:userId/hard-delete-account",
  authantication({ tokenType: tokenTypeEnum.Access }),
  authorization({ accessRoles: [,RoleEnum.ADMIN] }),
  validation(userValidation.hardDeleteSchema),
  userService.hardDelete,
);

