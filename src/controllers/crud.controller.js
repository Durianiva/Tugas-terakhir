const { success, error } = require("../utils/response");

function createCrudController({ service, resourceName, requiredFields = [] }) {
  async function getAll(req, res) {
    try {
      const data = await service.getAll();
      return success(res, {
        message: `Daftar ${resourceName} berhasil diambil`,
        data,
        meta: { total: data.length },
      });
    } catch (err) {
      console.error(err);
      return error(res, { message: err.message });
    }
  }

  async function getById(req, res) {
    try {
      const data = await service.getById(req.params.id);
      if (!data)
        return error(res, { statusCode: 404, message: `${resourceName} tidak ditemukan` });
      return success(res, { message: `Detail ${resourceName} berhasil diambil`, data });
    } catch (err) {
      console.error(err);
      return error(res, { message: err.message });
    }
  }

  async function create(req, res) {
    try {
      const missing = requiredFields.filter((f) => !req.body[f]);
      if (missing.length > 0)
        return error(res, {
          statusCode: 400,
          message: `Field wajib belum diisi: ${missing.join(", ")}`,
        });
      const data = await service.create(req.body);
      return success(res, { statusCode: 201, message: `${resourceName} berhasil dibuat`, data });
    } catch (err) {
      console.error(err);
      if (err.code === "ER_DUP_ENTRY")
        return error(res, { statusCode: 409, message: "Data duplikat (nilai unik sudah dipakai)" });
      return error(res, { message: err.message });
    }
  }

  async function update(req, res) {
    try {
      const data = await service.update(req.params.id, req.body);
      if (!data)
        return error(res, { statusCode: 404, message: `${resourceName} tidak ditemukan` });
      return success(res, { message: `${resourceName} berhasil diperbarui`, data });
    } catch (err) {
      console.error(err);
      if (err.code === "ER_DUP_ENTRY")
        return error(res, { statusCode: 409, message: "Data duplikat (nilai unik sudah dipakai)" });
      return error(res, { message: err.message });
    }
  }

  async function remove(req, res) {
    try {
      const deleted = await service.remove(req.params.id);
      if (!deleted)
        return error(res, { statusCode: 404, message: `${resourceName} tidak ditemukan` });
      return success(res, {
        message: `${resourceName} berhasil dihapus`,
        data: { id: Number(req.params.id) },
      });
    } catch (err) {
      console.error(err);
      return error(res, { message: err.message });
    }
  }

  return { getAll, getById, create, update, remove };
}

module.exports = { createCrudController };
