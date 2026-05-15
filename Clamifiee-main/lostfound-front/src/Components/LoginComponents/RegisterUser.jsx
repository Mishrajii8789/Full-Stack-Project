import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerNewUser } from "../../Services/LoginService";
import "./Auth.css";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterUser() {
  const navigate = useNavigate();
  const [form, setForm]               = useState({ username: "", password: "", personalName: "", email: "" });
  const [confirmPassword, setConfirm] = useState("");
  const [errors, setErrors]           = useState({});
  const [loading, setLoading]         = useState(false);
  const [showPwd, setShowPwd]         = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess]         = useState(false);

  const change = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.username.trim())     e.username     = "Required";
    if (!form.personalName.trim()) e.personalName = "Required";
    if (!form.email.trim())        e.email        = "Required";
    else if (!EMAIL_RE.test(form.email)) e.email  = "Invalid email format";
    if (!form.password.trim())     e.password     = "Required";
    else if (form.password.length < 6 || form.password.length > 20)
      e.password = "Must be 6–20 characters";
    else if (form.password !== confirmPassword)
      e.password = "Passwords do not match";
    if (!confirmPassword.trim())   e.confirmPassword = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await registerNewUser({
        username:     form.username.trim(),
        password:     form.password,
        personalName: form.personalName.trim(),
        email:        form.email.trim(),
        role:         "Student",   // always Student — Admin requires super-admin approval
      });
      if (res.data?.success) {
        setSuccess(true);
      } else {
        setErrors({ general: res.data?.message || "Registration failed" });
      }
    } catch (err) {
      const msg = err.request && !err.response
        ? "Cannot reach server. Is the backend running?"
        : err.response?.data?.message || "Registration failed. Please try again.";
      setErrors({ general: msg });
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
          <h1 className="auth-left-title">Join Clamifiee</h1>
          <p className="auth-left-sub">Create your campus lost &amp; found account</p>
          <div className="auth-left-features">
            <div className="auth-feature">📋 Report lost &amp; found items</div>
            <div className="auth-feature">🔍 Smart AI matching engine</div>
            <div className="auth-feature">💬 In-app chat with @mentions</div>
            <div className="auth-feature">🏆 Trust score &amp; badges</div>
          </div>
        </div>
        <div className="auth-left-blob auth-left-blob--1" />
        <div className="auth-left-blob auth-left-blob--2" />
      </div>

      {/* ── Right form panel ── */}
      <div className="auth-right auth-right--scroll">
        <div className="auth-card auth-card--wide">
          <div className="auth-card-header">
            <h2 className="auth-card-title">Create your account</h2>
            <p className="auth-card-sub">Fill in the details below to get started</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-row">
              <div className="auth-field">
                <label className="auth-label">Full Name <span className="auth-req">*</span></label>
                <input className={`auth-input ${errors.personalName ? "auth-input--err" : ""}`}
                  name="personalName" placeholder="e.g. Aditi Sharma"
                  value={form.personalName} onChange={change} />
                {errors.personalName && <span className="auth-err">{errors.personalName}</span>}
              </div>
              <div className="auth-field">
                <label className="auth-label">Username <span className="auth-req">*</span></label>
                <input className={`auth-input ${errors.username ? "auth-input--err" : ""}`}
                  name="username" placeholder="e.g. aditi123"
                  value={form.username} onChange={change} autoComplete="username" />
                {errors.username && <span className="auth-err">{errors.username}</span>}
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">Email <span className="auth-req">*</span></label>
              <input className={`auth-input ${errors.email ? "auth-input--err" : ""}`}
                name="email" type="email" placeholder="you@college.edu"
                value={form.email} onChange={change} autoComplete="email" />
              {errors.email && <span className="auth-err">{errors.email}</span>}
            </div>

            <div className="auth-row">
              <div className="auth-field">
                <label className="auth-label">Password <span className="auth-req">*</span></label>
                <div className="auth-input-wrap">
                  <input className={`auth-input ${errors.password ? "auth-input--err" : ""}`}
                    type={showPwd ? "text" : "password"} name="password"
                    placeholder="6–20 characters" value={form.password} onChange={change}
                    autoComplete="new-password" />
                  <button type="button" className="auth-eye" onClick={() => setShowPwd(p => !p)} tabIndex={-1}>
                    {showPwd ? "🙈" : "👁️"}
                  </button>
                </div>
                {errors.password && <span className="auth-err">{errors.password}</span>}
              </div>
              <div className="auth-field">
                <label className="auth-label">Confirm Password <span className="auth-req">*</span></label>
                <div className="auth-input-wrap">
                  <input className={`auth-input ${errors.confirmPassword ? "auth-input--err" : ""}`}
                    type={showConfirm ? "text" : "password"} placeholder="Re-enter password"
                    value={confirmPassword} onChange={e => setConfirm(e.target.value)}
                    autoComplete="new-password" />
                  <button type="button" className="auth-eye" onClick={() => setShowConfirm(p => !p)} tabIndex={-1}>
                    {showConfirm ? "🙈" : "👁️"}
                  </button>
                </div>
                {errors.confirmPassword && <span className="auth-err">{errors.confirmPassword}</span>}
              </div>
            </div>

            {errors.general && (
              <div className="auth-api-err"><span>⚠️</span> {errors.general}</div>
            )}

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? <><span className="auth-spinner" /> Creating account…</> : "Create account →"}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{" "}
            <button className="auth-switch-link" onClick={() => navigate("/login")}>Sign in</button>
          </p>
        </div>
      </div>

      {/* ── Success modal ── */}
      {success && (
        <div className="auth-overlay">
          <div className="auth-success-card">
            <div className="auth-success-icon">🎉</div>
            <h3>Account Created!</h3>
            <p>Your Clamifiee account is ready. Sign in to get started.</p>
            <button className="auth-submit" onClick={() => navigate("/login")}>Go to Sign In →</button>
          </div>
        </div>
      )}
    </div>
  );
}
