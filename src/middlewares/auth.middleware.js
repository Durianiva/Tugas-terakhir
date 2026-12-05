const jwt = require("jsonwebtoken");
const { error } = require("../utils/response");

const JWT_SECRET = process.env.JWT_SECRET || "edu_course_secret_key";

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return error(res, { statusCode: 401, message: "Autentikasi gagal: token tidak ada" });
  }

  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : authHeader;

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();       
  } catch (err) {
    return error(res, { statusCode: 401, message: "Autentikasi gagal: token tidak valid" });
  }
}

module.exports = { verifyToken };
