import multer from "multer";

const strorage = multer.memoryStorage();

export const upload = multer({
  storage: strorage,

  limits: {
    fileSize: 10 * 1024 * 1024,
  },

  fileFilter: (req, file, callback) => {
    if (file.mimetype !== "application/pdf") {
      return callback(new Error("Seuls les fichiers PDF sont autorisés !"));
    }
    callback(null, true);
  },
});
