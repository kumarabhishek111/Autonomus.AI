import multer from "multer";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
  fileFilter: (req, file, cb) => {
    const isPdfMime = file.mimetype === "application/pdf";
    const isPdfExt = file.originalname.toLowerCase().endsWith(".pdf");

    if (!isPdfMime || !isPdfExt) {
      return cb(new Error("Only PDF files (.pdf) are allowed."));
    }
    cb(null, true);
  },
});

/**
 * Wraps multer upload so file validation errors return clean 400 JSON responses.
 */
export function handlePdfUpload(req, res, next) {
  upload.single("resume")(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        ok: false,
        message: "Resume PDF must be 5 MB or smaller.",
      });
    }

    return res.status(400).json({
      ok: false,
      message: err.message || "Invalid file upload.",
    });
  });
}
