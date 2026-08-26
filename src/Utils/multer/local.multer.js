import multer from "multer";
import path from "node:path";
import fs from "node:fs";
export const fileValidation = {
  images: ["image/png", "image/jpg", "image/gif", "image/jpeg"],
  videos: ["video/mp4", "video/mpeg", "video/jpeg", "video/mj2"],
  audios: ["audio/3gpp2", "audio/aac", "audio/mp3"],
  documents: ["application/pdf"],
};

export const localFileUpload = ({
  customPath = "general",
  validation = [],
}) => {
  const basePath = `uploads/${customPath}`;

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      let userBasePath = basePath;
      if (req.user?._id) userBasePath += `/${req.user._id}`;
      const fullPath = path.resolve(`./src/${userBasePath}`);
      if (!fs.existsSync(fullPath)) fs.mkdirSync(fullPath, { recursive: true });
      cb(null, path.resolve(fullPath));
    },
    filename: (req, file, cb) => {
      const uniqeFileName =
        Date.now() +
        "-" +
        Math.round(Math.random() * 1e9) +
        "-" +
        file.originalname;
      file.finalPath = `${basePath}/${req.user._id}/${uniqeFileName}`;
      cb(null, uniqeFileName);
    },
  });

  const fileFilter = (req, file, cb) => {
    req.validation = validation;
    if (validation.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("invalid File Type"));
    }
  };
  return multer({ fileFilter, storage });
};
