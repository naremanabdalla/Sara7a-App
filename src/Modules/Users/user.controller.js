import { Router } from "express";
import * as userService from "./user.service.js";
import { authantication } from "../../Middlewares/authntication.middleware.js";
import { tokenTypeEnum } from "../../Utils/enums/user.enum.js";
const router = Router();

export default router;

router.get(
  "/profile",
  authantication({ tokenType: tokenTypeEnum.Access }),
  userService.getProfile,
);
