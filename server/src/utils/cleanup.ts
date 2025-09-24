import { Request } from "express";
import fs from "fs";

export const removeLocalFile = (localPath : string) => {
  fs.unlink(localPath, (err) => {
    if (err) console.error("Error while removing local files: ", err);
    else {
      console.info("Removed local: ", localPath);
    }
  });
};

export const removeUnusedMulterImageFilesOnError = (req : Request) => {
  try {
    const multerFile = req.file;
    const multerFiles = req.files;

    if (multerFile) {
      removeLocalFile(multerFile.path);
    }

    if(Array.isArray(multerFiles) && multerFiles.length > 0) {
      multerFiles.forEach((file) =>{
        removeLocalFile(file.path);
      })
    }

    if (multerFiles) {
      const filesValueArray = Object.values(multerFiles);
      filesValueArray.map((fileFields) => {
        fileFields.map((fileObject : Express.Multer.File) => {
          removeLocalFile(fileObject.path);
        });
      });
    }
  } catch (error) {
    // fail silently
    console.error("Error while removing image files: ", error);
  }
};