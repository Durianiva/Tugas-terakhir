const express = require("express");
const router = express.Router();
const { upload } = require("../services/upload.service");
const { success, error } = require("../utils/response");

router.post("/", upload.single("file"), (req, res) => {
  if (!req.file) {
    return error(res, { statusCode: 400, message: "File tidak ditemukan (gunakan field 'file')" });
  }
  return success(res, {
    statusCode: 201,
    message: "Upload berhasil",
    data: {
      filename: req.file.filename,
      originalname: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
      url: `/uploads/${req.file.filename}`,
    },
  });
});

module.exports = router;
