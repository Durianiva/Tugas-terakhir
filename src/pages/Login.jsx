import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthHeader from "../components/AuthHeader";
import AuthCard from "../components/AuthCard";
import FormField from "../components/FormField";
import PasswordField from "../components/PasswordField";
import { loginUser } from "../services/api";
import "../register.css";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("E-mail dan kata sandi wajib diisi.");
      return;
    }
    try {
      setError(""); setLoading(true);
      await loginUser(email.trim(), password);
      navigate("/beranda");
    } catch (err) {
      setError(err?.response?.data?.message || "Email atau password salah.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <AuthHeader />
      <AuthCard title="Masuk ke Akun" tagline="Yuk, lanjutkan belajarmu di videobelajar" secondaryText="Daftar" secondaryLink="/register">
        <form onSubmit={handleSubmit}>
          <FormField label="E-Mail" id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <PasswordField label="Kata Sandi" id="password" value={password} onChange={(e) => setPassword(e.target.value)} helperText="Masukkan kata sandi akun yang terdaftar." />
          {error && <p className="auth-message error" role="alert">{error}</p>}
          <div className="forgot-password">Lupa Password?</div>
          <div className="btn-primary">
            <button type="submit" disabled={loading}>{loading ? "Memproses..." : "Masuk"}</button>
          </div>
        </form>
      </AuthCard>
    </>
  );
}

export default Login;