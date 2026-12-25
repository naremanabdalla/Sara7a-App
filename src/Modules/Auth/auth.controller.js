import { Router } from "express";
import * as authService from "./auth.service.js";
import { authantication } from "../../Middlewares/authntication.middleware.js";
import { tokenTypeEnum } from "../../Utils/enums/user.enum.js";
import * as authValidation from "../Auth/auth.validation.js"
import { validation } from "../../Middlewares/validation.middleware.js";
const router = Router();

router.post("/signup",validation(authValidation.signUpSchema), authService.signup);
router.post("/login",validation(authValidation.loginSchema), authService.login);
router.patch("/confirm-email",validation(authValidation.confirmEmailSchema), authService.confirmEmail);
router.patch("/resend-otp",validation(authValidation.resendOTPSchema), authService.resendOTP);
router.patch("/forget-password",validation(authValidation.forgetPassword), authService.forgetPassword);
router.patch("/reset-password",validation(authValidation.resetPassword), authService.resetPassword);
router.post(
  "/refresh-token",
  authantication({ tokenType: tokenTypeEnum.Refresh }),
  authService.refreshToken,
);
router.post("/social-login", authService.loginWithGoogle);
router.post("/logout", authantication({tokenType: tokenTypeEnum.Access}), authService.logout);
router.post("/logout-with-redis", authantication({tokenType: tokenTypeEnum.Access}), authService.logoutWithRedis);
export default router;
