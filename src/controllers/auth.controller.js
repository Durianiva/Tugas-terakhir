const authService = require("../services/auth.service");
const emailService = require("../services/email.service");
const { success, error } = require("../utils/response");

async function register(req, res) {
  try {
    const { fullname, username, email, password } = req.body;

    if (!fullname || !username || !email || !password) {
      return error(res, {
        statusCode: 400, 
        message: "Field wajib: fullname, username, email, password",
      });
    }

    const { user, verificationToken } = await authService.register({
      fullname,
      username,
      email,
      password,
    });

    let emailInfo = null;
    try {
      emailInfo = await emailService.sendVerificationEmail({
        to: email,
        fullname,
        token: verificationToken,
      });
    } catch (mailErr) {
      console.error("Gagal kirim email verifikasi:", mailErr.message);
    }

    return success(res, {
      statusCode: 201, 
      message: "Registrasi berhasil. Silakan cek email untuk verifikasi.",
      data: {
        user,
        verification: emailInfo
          ? { previewUrl: emailInfo.previewUrl, verifyUrl: emailInfo.verifyUrl }
          : null,
      },
    });
  } catch (err) {
    console.error(err);
    if (err.code === "ER_DUP_ENTRY")
      return error(res, { statusCode: 409, message: "Email atau username sudah terdaftar" });
    return error(res, { message: err.message });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return error(res, { statusCode: 400, message: "Field wajib: email, password" });
    }

    const result = await authService.login({ email, password });

    if (!result.ok) {
      return error(res, { statusCode: 401, message: "Email atau password salah" });
    }

    return success(res, {
      statusCode: 200, 
      message: "Login berhasil",
      data: { token: result.token, user: result.user },
    });
  } catch (err) {
    console.error(err);
    return error(res, { message: err.message });
  }
}

async function verifyEmail(req, res) {
  try {
    const token = req.query.token || req.body.token;
    if (!token) return error(res, { statusCode: 400, message: "Token wajib diisi" });

    const verified = await authService.verifyEmailToken(token);
    if (!verified) {
      return error(res, { statusCode: 400, message: "Invalid Verification Token" });
    }
    return success(res, { statusCode: 200, message: "Email Verified Successfully" });
  } catch (err) {
    console.error(err);
    return error(res, { message: err.message });
  }
}

module.exports = { register, login, verifyEmail };
