import { Router } from "express";
import * as authService from "./auth.service.js";
import { authantication } from "../../Middlewares/authntication.middleware.js";
import { tokenTypeEnum } from "../../Utils/enums/user.enum.js";
const router = Router();

router.post("/signup", authService.signup);
router.get("/login", authService.login);
router.post(
  "/refresh-token",
  authantication({ tokenType: tokenTypeEnum.Refresh }),
  authService.refreshToken,
);
router.post("/social-login", authService.loginWithGoogle);
export default router;
