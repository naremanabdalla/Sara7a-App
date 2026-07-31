import { Router } from "express";
import * as userService from "./user.service.js";
import { authantication, authorization } from "../../Middlewares/authntication.middleware.js";
import { RoleEnum, tokenTypeEnum } from "../../Utils/enums/user.enum.js";
const router = Router();

export default router;

router.get(
  "/profile",
  authantication({ tokenType: tokenTypeEnum.Access }),
  
  authorization({accessRoles:[RoleEnum.Admin]}),
  userService.getProfile,
);
