require("dotenv").config();
const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "edu_course",
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  queueLimit: 0,
  charset: "utf8mb4_unicode_ci",
});

async function testConnection() {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
    console.log(
      `✅ Database terhubung: ${process.env.DB_NAME}@${process.env.DB_HOST}:${process.env.DB_PORT}`
    );
  } finally {
    conn.release();
  }
}

module.exports = { pool, testConnection };
