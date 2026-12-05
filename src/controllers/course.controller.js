const courseService = require("../services/course.service");
const { success, error } = require("../utils/response");

async function getAll(req, res) {
  try {
    const data = await courseService.getAllCourses(req.query);
    return success(res, {
      message: "Daftar course berhasil diambil",
      data,
      meta: { total: data.length, filters: req.query },
    });
  } catch (err) {
    console.error(err);
    return error(res, { message: err.message });
  }
}

async function getById(req, res) {
  try {
    const data = await courseService.getCourseById(req.params.id);
    if (!data) return error(res, { statusCode: 404, message: "Course tidak ditemukan" });
    return success(res, { message: "Detail course berhasil diambil", data });
  } catch (err) {
    console.error(err);
    return error(res, { message: err.message });
  }
}

async function create(req, res) {
  try {
    const { category_id, tutor_id, title, slug } = req.body;
    if (!category_id || !tutor_id || !title || !slug) {
      return error(res, {
        statusCode: 400,
        message: "Field wajib: category_id, tutor_id, title, slug",
      });
    }
    const data = await courseService.createCourse(req.body);
    return success(res, { statusCode: 201, message: "Course berhasil dibuat", data });
  } catch (err) {
    console.error(err);
    if (err.code === "ER_DUP_ENTRY")
      return error(res, { statusCode: 409, message: "Data duplikat (slug sudah dipakai)" });
    if (err.code === "ER_NO_REFERENCED_ROW_2")
      return error(res, { statusCode: 400, message: "category_id atau tutor_id tidak valid" });
    return error(res, { message: err.message });
  }
}

async function update(req, res) {
  try {
    const data = await courseService.updateCourse(req.params.id, req.body);
    if (!data) return error(res, { statusCode: 404, message: "Course tidak ditemukan" });
    return success(res, { message: "Course berhasil diperbarui", data });
  } catch (err) {
    console.error(err);
    if (err.code === "ER_DUP_ENTRY")
      return error(res, { statusCode: 409, message: "Data duplikat (slug sudah dipakai)" });
    return error(res, { message: err.message });
  }
}

async function remove(req, res) {
  try {
    const deleted = await courseService.deleteCourse(req.params.id);
    if (!deleted) return error(res, { statusCode: 404, message: "Course tidak ditemukan" });
    return success(res, { message: "Course berhasil dihapus", data: { id: Number(req.params.id) } });
  } catch (err) {
    console.error(err);
    return error(res, { message: err.message });
  }
}

module.exports = { getAll, getById, create, update, remove };
