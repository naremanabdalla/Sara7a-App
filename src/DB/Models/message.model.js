import mongoose from "mongoose";
import {
  GenderEnum,
  ProveiderEnum,
  RoleEnum,
} from "../../Utils/enums/user.enum.js";

const messageSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: [true, "content is mandatory"],
      minLength: [1, "message must be at least 1 characters long"],
      maxLength: [500, "message can not esceed 500 characters long"],
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
    ref:"User",
    required:true
    },
    isRead: {
      type:Boolean,
    default:false,
    },
    isFavorite: {
      type:Boolean,
    default:false,
    },
  },
  {
    timestamps: true,
  },
);
messageSchema.index({reciverId:1})

const MessageModel = mongoose.model("Message", messageSchema);
export default MessageModel;
