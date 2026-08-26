import { fileTypeFromFile } from "file-type";
import fs from "node:fs";

export const checkMagicNumber = async (req, res, next) => {
  const files = req.file ? [req.file] : req.files;

  if (!files || files.length === 0) {
    return next(new Error("No file uploaded"));
  }
  for (const file of files) {
    const type = await fileTypeFromFile(file.path);

    if (!type || !req.validation.includes(type.mime)) {
      fs.unlinkSync(file.path);
      return next(new Error("Invalid File Type"));
    }
  }

  next();
};
