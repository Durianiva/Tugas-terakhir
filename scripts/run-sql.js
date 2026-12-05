require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

async function main() {
  const file = process.argv[2];
  if (!file) {
    console.error("Pemakaian: node scripts/run-sql.js <file.sql>");
    process.exit(1);
  }
  const sql = fs.readFileSync(path.resolve(file), "utf8");
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "edu_course",
    multipleStatements: true, 
  });
  try {
    await conn.query(sql);
    console.log(`✅ Berhasil menjalankan: ${file}`);
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error("❌ Gagal menjalankan SQL:", err.message);
  process.exit(1);
});
