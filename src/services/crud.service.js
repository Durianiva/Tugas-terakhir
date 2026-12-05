const { pool } = require("../config/db");

function createCrudService({ table, fields, hidden = [] }) {
  const selectCols =
    hidden.length > 0
      ? ["id", ...fields, "created_at", "updated_at"]
          .filter((c) => !hidden.includes(c))
          .join(", ")
      : "*";

  async function getAll() {
    const [rows] = await pool.query(
      `SELECT ${selectCols} FROM ${table} ORDER BY id ASC`
    );
    return rows;
  }

  async function getById(id) {
    const [rows] = await pool.query(
      `SELECT ${selectCols} FROM ${table} WHERE id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  async function create(data) {
    const cols = [];
    const placeholders = [];
    const values = [];
    for (const f of fields) {
      if (data[f] !== undefined) {
        cols.push(f);
        placeholders.push("?");
        values.push(data[f]);
      }
    }
    if (cols.length === 0) throw new Error("Tidak ada field valid untuk disimpan");
    const [result] = await pool.query(
      `INSERT INTO ${table} (${cols.join(", ")}) VALUES (${placeholders.join(", ")})`,
      values
    );
    return getById(result.insertId);
  }

  async function update(id, data) {
    const set = [];
    const values = [];
    for (const f of fields) {
      if (data[f] !== undefined) {
        set.push(`${f} = ?`);
        values.push(data[f]);
      }
    }
    if (set.length === 0) return getById(id);
    values.push(id);
    const [result] = await pool.query(
      `UPDATE ${table} SET ${set.join(", ")} WHERE id = ?`,
      values
    );
    if (result.affectedRows === 0) return null;
    return getById(id);
  }

  async function remove(id) {
    const [result] = await pool.query(`DELETE FROM ${table} WHERE id = ?`, [id]);
    return result.affectedRows > 0;
  }

  return { getAll, getById, create, update, remove, table };
}

module.exports = { createCrudService };
