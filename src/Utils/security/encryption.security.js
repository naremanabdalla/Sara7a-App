import crypto from "crypto";
import { ENC_KEY } from "../../../config/config.service.js";

const IV_LENGTH = 16; // AES block size
export const ENCRYPTION_SECRET_KEY = Buffer.from(ENC_KEY); // Must be 32 bytes for AES-256

export const encrypt = (text) => {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(
    "aes-256-cbc",
    ENCRYPTION_SECRET_KEY,
    iv,
  );
  let encryptedDate = cipher.update(text, "utf-8", "hex");
  encryptedDate += cipher.final("hex");
  return `${iv.toString("hex")}:${encryptedDate}`;
};

export const decrypt = (encryptedData) => {
  const [ivHex, encryptedText] = encryptedData.split(":");
  const binaryLikeIv = Buffer.from(ivHex, "hex");
  const decipher = crypto.createDecipheriv(
    "aes-256-cbc",
    ENCRYPTION_SECRET_KEY,
    binaryLikeIv,
  );
  let decryptedDate = decipher.update(encryptedText, "hex", "utf-8");
  decryptedDate += decipher.final("utf-8");
  return decryptedDate;
};
