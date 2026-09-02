import { Router } from "express";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as messageService from "./messages.service.js";
import * as messageValidation from "./messages.validation.js";
import { authantication } from "../../Middlewares/authntication.middleware.js";
import { tokenTypeEnum } from "../../Utils/enums/user.enum.js";
const router = Router();

router.post(
  "/send-message/:receiverId",
  validation(messageValidation.sendMessageSchema),
  messageService.sendMessage,
);
router.get(
  "/",
  authantication({ tokenType: tokenTypeEnum.Access }),
  messageService.getMessage,
);
router.patch(
  "/:messageId/read",
  validation(messageValidation.toggleReadSchema),
  authantication({ tokenType: tokenTypeEnum.Access }),
  messageService.toggleRead,
);
router.patch(
  "/:messageId/favrite",
  validation(messageValidation.toggleReadSchema),
  authantication({ tokenType: tokenTypeEnum.Access }),
  messageService.toggleFavrite,
);
export default router;
