const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const { pool } = require("../config/db");

const JWT_SECRET = process.env.JWT_SECRET || "edu_course_secret_key";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";
const SALT_ROUNDS = 10;

async function findByEmail(email) {
  const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
  return rows[0] || null;
}

async function register({ fullname, username, email, password }) {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const verificationToken = uuidv4();

  const [result] = await pool.query(
    `INSERT INTO users (full_name, username, email, password_hash, verification_token, is_verified)
     VALUES (?, ?, ?, ?, ?, FALSE)`,
    [fullname, username, email, passwordHash, verificationToken]
  );

  const [rows] = await pool.query(
    `SELECT id, full_name, username, email, role, is_verified, created_at
     FROM users WHERE id = ?`,
    [result.insertId]
  );
  return { user: rows[0], verificationToken };
}

async function login({ email, password }) {
  const user = await findByEmail(email);
  if (!user) return { ok: false, reason: "not_found" };

  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) return { ok: false, reason: "wrong_password" };

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return {
    ok: true,
    token,
    user: {
      id: user.id,
      full_name: user.full_name,
      username: user.username,
      email: user.email,
      role: user.role,
      is_verified: !!user.is_verified,
    },
  };
}

async function verifyEmailToken(token) {
  const [rows] = await pool.query(
    "SELECT id FROM users WHERE verification_token = ?",
    [token]
  );
  if (rows.length === 0) return false; 

  await pool.query(
    "UPDATE users SET is_verified = TRUE, verification_token = NULL WHERE id = ?",
    [rows[0].id]
  );
  return true;
}

module.exports = { register, login, findByEmail, verifyEmailToken, JWT_SECRET };
