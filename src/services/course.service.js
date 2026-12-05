const { pool } = require("../config/db");

async function getAllCourses(query = {}) {
  const { topic, category_id, search, sortBy, order } = query;

  const where = [];
  const params = [];

  if (category_id) {
    where.push("c.category_id = ?");
    params.push(category_id);
  }
  if (topic) {
    where.push("(cat.slug = ? OR cat.name = ?)");
    params.push(topic, topic);
  }
  if (search) {
    where.push("(c.title LIKE ? OR c.headline LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }

  const sortable = {
    id: "c.id",
    title: "c.title",
    price: "c.price",
    rating: "c.rating_average",
    newest: "c.created_at",
  };
  const sortCol = sortable[sortBy] || "c.id";
  const sortDir = String(order).toLowerCase() === "desc" ? "DESC" : "ASC";

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const [rows] = await pool.query(
    `SELECT c.*, cat.name AS category_name, t.name AS tutor_name
     FROM courses c
     JOIN categories cat ON cat.id = c.category_id
     JOIN tutors t       ON t.id = c.tutor_id
     ${whereSql}
     ORDER BY ${sortCol} ${sortDir}`,
    params
  );
  return rows;
}

async function getCourseById(id) {
  const [rows] = await pool.query(
    `SELECT c.*, cat.name AS category_name, t.name AS tutor_name
     FROM courses c
     JOIN categories cat ON cat.id = c.category_id
     JOIN tutors t       ON t.id = c.tutor_id
     WHERE c.id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function getCoursesByCategory(categoryId) {
  const [rows] = await pool.query(
    `SELECT * FROM courses WHERE category_id = ? ORDER BY id ASC`,
    [categoryId]
  );
  return rows;
}

async function createCourse(data) {
  const {
    category_id,
    tutor_id,
    title,
    slug,
    headline = null,
    description = null,
    image_url = null,
    price = 0,
    is_published = false,
  } = data;

  const [result] = await pool.query(
    `INSERT INTO courses
       (category_id, tutor_id, title, slug, headline, description, image_url, price, is_published)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [category_id, tutor_id, title, slug, headline, description, image_url, price, is_published]
  );
  return getCourseById(result.insertId);
}

async function updateCourse(id, data) {
  const allowed = [
    "category_id",
    "tutor_id",
    "title",
    "slug",
    "headline",
    "description",
    "image_url",
    "price",
    "is_published",
  ];
  const fields = [];
  const values = [];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }
  if (fields.length === 0) return getCourseById(id);

  values.push(id);
  const [result] = await pool.query(
    `UPDATE courses SET ${fields.join(", ")} WHERE id = ?`,
    values
  );
  if (result.affectedRows === 0) return null;
  return getCourseById(id);
}

async function deleteCourse(id) {
  const [result] = await pool.query(`DELETE FROM courses WHERE id = ?`, [id]);
  return result.affectedRows > 0;
}

module.exports = {
  getAllCourses,
  getCourseById,
  getCoursesByCategory,
  createCourse,
  updateCourse,
  deleteCourse,
};
