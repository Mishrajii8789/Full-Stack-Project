import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../../Services/LoginService";
import "./Auth.css";

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm]         = useState({ username: "", password: "" });
  const [errors, setErrors]     = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading]   = useState(false);
  const [showPwd, setShowPwd]   = useState(false);
  const glowRef = useRef(null);

  useEffect(() => {
    const move = e => {
      if (glowRef.current) {
        glowRef.current.style.left = e.clientX + "px";
        glowRef.current.style.top  = e.clientY + "px";
      }
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  const change = e => {
    setApiError("");
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    const e = {};
    if (!form.username.trim()) e.username = "Username is required";
    if (!form.password.trim()) e.password = "Password is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setApiError("");
    try {
      const res  = await loginUser(form.username, form.password);
      const data = res.data;
      if (data.success) {
        const role = data.role.toLowerCase().trim();
        localStorage.setItem("username", form.username);
        localStorage.setItem("role", role);
        if (role === "admin")        navigate("/AdminMenu");
        else if (role === "student") navigate("/StudentMenu");
        else { setApiError("Unknown role: " + role); localStorage.clear(); }
      } else {
        setApiError(data.message || "Invalid username or password");
        localStorage.clear();
      }
    } catch (err) {
      if (err.request && !err.response) setApiError("Cannot reach server. Is the backend running?");
      else setApiError(err.response?.data?.message || "Login failed. Please try again.");
      localStorage.clear();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-root">

      {/* ── Left panel ── */}
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-left-logo">C</div>
          <h1 className="auth-left-title">Clamifiee</h1>
          <p className="auth-left-sub">The smart campus lost &amp; found platform</p>
          <div className="auth-left-features">
            <div className="auth-feature">🤖 AI-powered item matching</div>
            <div className="auth-feature">🔔 Real-time notifications</div>
            <div className="auth-feature">🛡️ Verified claim workflow</div>
            <div className="auth-feature">📍 Campus zone tracking</div>
          </div>
        </div>
        <div className="auth-left-blob auth-left-blob--1" />
        <div className="auth-left-blob auth-left-blob--2" />
      </div>

      {/* ── Right form panel ── */}
      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2 className="auth-card-title">Welcome back</h2>
            <p className="auth-card-sub">Sign in to your Clamifiee account</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label className="auth-label">Username</label>
              <input className={`auth-input ${errors.username ? "auth-input--err" : ""}`}
                name="username" placeholder="Enter your username"
                value={form.username} onChange={change} autoComplete="username" />
              {errors.username && <span className="auth-err">{errors.username}</span>}
            </div>

            <div className="auth-field">
              <div className="auth-label-row">
                <label className="auth-label">Password</label>
                <button type="button" className="auth-forgot">Forgot password?</button>
              </div>
              <div className="auth-input-wrap">
                <input className={`auth-input ${errors.password ? "auth-input--err" : ""}`}
                  type={showPwd ? "text" : "password"} name="password"
                  placeholder="Enter your password" value={form.password} onChange={change}
                  autoComplete="current-password" />
                <button type="button" className="auth-eye" onClick={() => setShowPwd(p => !p)} tabIndex={-1}>
                  {showPwd ? "🙈" : "👁️"}
                </button>
              </div>
              {errors.password && <span className="auth-err">{errors.password}</span>}
            </div>

            {apiError && <div className="auth-api-err"><span>⚠️</span> {apiError}</div>}

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? <><span className="auth-spinner" /> Signing in…</> : "Sign in →"}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?{" "}
            <button className="auth-switch-link" onClick={() => navigate("/Register")}>Create one</button>
          </p>
        </div>
      </div>
    </div>
  );
}
