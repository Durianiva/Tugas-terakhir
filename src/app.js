const express = require("express");
const cors = require("cors");
const path = require("path");
const routes = require("./routes");
const { error } = require("./utils/response");

const app = express();

app.use(cors());              
app.use(express.json());       
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()}  ${req.method} ${req.originalUrl}`);
  next();
});

app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

app.get("/health", (req, res) => {
  res.json({ success: true, message: "Server berjalan 🚀", uptime: process.uptime() });
});

app.use("/api", routes);

app.use((req, res) => {
  return error(res, { statusCode: 404, message: `Route tidak ditemukan: ${req.method} ${req.originalUrl}` });
});

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  return error(res, { statusCode: 500, message: err.message || "Internal Server Error" });
});

module.exports = app;
