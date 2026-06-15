import { LogIn, UserPlus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, register, saveSession } from "../api/client.js";

export default function AuthPage() {
  const navigate = useNavigate();
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [registerForm, setRegisterForm] = useState({ username: "", email: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [registerError, setRegisterError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submitLogin(event) {
    event.preventDefault();
    setLoginError("");
    setLoading(true);
    try {
      const result = await login(loginForm);
      saveSession(result);
      navigate(result.user.role === "ADMIN" ? "/admin" : "/portal");
    } catch (err) {
      setLoginError(
        err.response?.data?.message || err.response?.data?.detail || err.message || "Login failed"
      );
    } finally {
      setLoading(false);
    }
  }

  async function submitRegister(event) {
    event.preventDefault();
    setRegisterError("");
    setLoading(true);
    try {
      await register(registerForm);
      const result = await login({ username: registerForm.username, password: registerForm.password });
      saveSession(result);
      navigate("/portal");
    } catch (err) {
      setRegisterError(
        err.response?.data?.message || err.response?.data?.detail || err.message || "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <header className="page-header"><h1>Account</h1></header>
      <div className="auth-grid">
        <form className="form-panel" onSubmit={submitLogin}>
          <h2>Login</h2>
          {loginError && <div className="status error">{loginError}</div>}
          <label>
            Username
            <input
              value={loginForm.username}
              onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
              required
              autoComplete="username"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              required
              autoComplete="current-password"
            />
          </label>
          <button className="primary-button" disabled={loading}>
            <LogIn size={16} /> {loading ? "Signing in…" : "Login"}
          </button>
        </form>

        <form className="form-panel" onSubmit={submitRegister}>
          <h2>Register</h2>
          {registerError && <div className="status error">{registerError}</div>}
          <label>
            Username
            <input
              value={registerForm.username}
              onChange={(e) => setRegisterForm({ ...registerForm, username: e.target.value })}
              required
              minLength={3}
              autoComplete="username"
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={registerForm.email}
              onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
              required
              autoComplete="email"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={registerForm.password}
              onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </label>
          <button className="primary-button" disabled={loading}>
            <UserPlus size={16} /> {loading ? "Creating account…" : "Register"}
          </button>
        </form>
      </div>
    </section>
  );
}
