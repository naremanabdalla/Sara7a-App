import { create, findById, findOne } from "../../DB/database.repository.js";
import MessageModel from "../../DB/Models/message.model.js";
import UserModel from "../../DB/Models/user.model.js";
import { NotFoundException } from "../../Utils/response/error.response.js";
import { successResponse } from "../../Utils/response/success.response.js";

export const sendMessage = async (req, res) => {
  const { receiverId } = req.params;
  const { content } = req.body;

  const receiver = await findOne({
    model: UserModel,
    filter: { _id: receiverId, freezedAt: { $exists: false } },
  });
  if (!receiver)
    throw NotFoundException("Reciver not found or account freezed");

  const message = await create({
    model: MessageModel,
    data: [{ content, receiverId }],
  });

  successResponse({
    res,
    message: "message send successfully",
    statusCode: 201,
    data: { message },
  });
};
export const getMessage = async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const receiverId = req.user._id;
  const skip = (page - 1) * limit;

  const [message, totalMessage] = await Promise.all([
    MessageModel.find({ receiverId })
      .sort({ createdAt: -1 })
      .skip(Number(skip))
      .limit(Number(limit)),
    MessageModel.countDocuments({ receiverId }),
  ]);

  successResponse({
    res,
    message: "Inbox Retrived successfully",
    statusCode: 201,
    data: {
      message,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(totalMessage / limit),
        totalMessage,
      },
    },
  });
};

export const toggleRead = async (req, res) => {
  const { messageId } = req.params;
  const receiverId = req.user._id;

  const message = await findById({ model: MessageModel, id: messageId });
  if (!message || message.receiverId.toString() !== receiverId.toString())
    throw NotFoundException("message not found or unautharized");

  message.isRead = !message.isRead;
  await message.save();
  successResponse({
    res,
    message: `message Marked as ${message.isRead ? "read" : "unread"}`,
    statusCode: 200,
    data: {
      updatedMessage: message,
    },
  });
};
export const toggleFavrite = async (req, res) => {
  const { messageId } = req.params;
  const receiverId = req.user._id;

  const message = await findById({ model: MessageModel, id: messageId });
  if (!message || message.receiverId.toString() !== receiverId.toString())
    throw NotFoundException("message not found or unautharized");

  message.isFavorite = !message.isFavorite;
  await message.save();
  successResponse({
    res,
    message: `message Marked as ${message.isFavorite ? "favrite" : "unfavrite"}`,
    statusCode: 200,
    data: {
      updatedMessage: message,
    },
  });
};
