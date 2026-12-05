function success(res, { statusCode = 200, message = "OK", data = null, meta = null }) {
  const body = { success: true, message };
  if (meta) body.meta = meta;
  if (data !== null) body.data = data;
  return res.status(statusCode).json(body);
}

function error(res, { statusCode = 500, message = "Internal Server Error" }) {
  return res.status(statusCode).json({ success: false, message });
}

module.exports = { success, error };
