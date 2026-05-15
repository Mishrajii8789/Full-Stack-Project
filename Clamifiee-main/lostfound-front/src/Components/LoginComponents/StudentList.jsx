import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Trash2, Search, ChevronLeft, CheckCircle2, Shield, Mail, User } from "lucide-react";
import { deleteUser, getAllStudents } from "../../Services/LoginService";
import { InlineTrustBadge } from "../TrustComponents/TrustBadge";
import "./StudentList.css";

export default function StudentList() {
  const navigate  = useNavigate();
  const [students, setStudents]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [query, setQuery]             = useState("");
  const [error, setError]             = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [deleting, setDeleting]       = useState(null);

  useEffect(() => {
    const role = (localStorage.getItem("role") || "").toLowerCase();
    if (role !== "admin") { navigate("/"); return; }
    getAllStudents()
      .then(r => setStudents(r.data || []))
      .catch(() => setError("Failed to load students"))
      .finally(() => setLoading(false));
  }, [navigate]);

  const removeStudent = (username) => {
    setDeleting(username);
    deleteUser(username)
      .then(() => {
        setStudents(prev => prev.filter(s => s.username !== username));
        setShowSuccess(true);
      })
      .catch(() => setError("Failed to delete student"))
      .finally(() => setDeleting(null));
  };

  const filtered = students.filter(s => {
    const q = query.toLowerCase();
    return (
      (s.personalName || "").toLowerCase().includes(q) ||
      (s.email        || "").toLowerCase().includes(q) ||
      (s.username     || "").toLowerCase().includes(q)
    );
  });

  if (loading) return (
    <div className="sl-loader">
      <div className="sl-spinner" />
      <p>Loading students…</p>
    </div>
  );

  if (error) return (
    <div className="sl-loader sl-loader--error">
      <span style={{ fontSize: 36 }}>⚠️</span>
      <p>{error}</p>
      <button className="sl-btn-primary" onClick={() => window.location.reload()}>Retry</button>
    </div>
  );

  return (
    <div className="sl-root">

      {/* ── Header ── */}
      <header className="sl-header">
        <button className="sl-back" onClick={() => navigate(-1)}>
          <ChevronLeft size={15} /> Back
        </button>
        <span className="sl-brand">◈ Clamifiee</span>
        <span className="sl-header-right">Admin Panel</span>
      </header>

      <div className="sl-content">

        {/* ── Page title ── */}
        <div className="sl-page-title">
          <div className="sl-title-icon">
            <Users size={26} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="sl-title">Student Management</h1>
            <p className="sl-subtitle">View, search and manage registered students</p>
          </div>
        </div>

        {/* ── Stats row ── */}
        <div className="sl-stats-row">
          <div className="sl-stat-card">
            <div className="sl-stat-icon sl-stat-icon--purple"><Users size={20} /></div>
            <div>
              <div className="sl-stat-value">{students.length}</div>
              <div className="sl-stat-label">Total Students</div>
            </div>
          </div>
          <div className="sl-stat-card">
            <div className="sl-stat-icon sl-stat-icon--green"><Shield size={20} /></div>
            <div>
              <div className="sl-stat-value">{filtered.length}</div>
              <div className="sl-stat-label">Showing</div>
            </div>
          </div>
        </div>

        {/* ── Search ── */}
        <div className="sl-search-wrap">
          <div className="sl-search-box">
            <Search size={15} className="sl-search-icon" />
            <input
              type="text"
              placeholder="Search by name, email or username…"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
            {query && (
              <button className="sl-search-clear" onClick={() => setQuery("")}>✕</button>
            )}
          </div>
        </div>

        {/* ── Table ── */}
        <div className="sl-table-card">
          {filtered.length === 0 ? (
            <div className="sl-empty">
              <span className="sl-empty-icon">👥</span>
              <h3>No students found</h3>
              <p>{query ? "Try a different search term." : "No students registered yet."}</p>
            </div>
          ) : (
            <div className="sl-table-wrap">
              <table className="sl-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Username</th>
                    <th>Trust</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s, i) => (
                    <tr key={s.username}>
                      <td className="sl-td-num">{i + 1}</td>
                      <td>
                        <div className="sl-student-cell">
                          <div className="sl-avatar">
                            {(s.personalName || s.username || "?").charAt(0).toUpperCase()}
                          </div>
                          <span className="sl-student-name">{s.personalName || s.username}</span>
                        </div>
                      </td>
                      <td>
                        <div className="sl-email-cell">
                          <Mail size={12} className="sl-cell-icon" />
                          {s.email || "—"}
                        </div>
                      </td>
                      <td>
                        <div className="sl-username-cell">
                          <User size={12} className="sl-cell-icon" />
                          @{s.username}
                        </div>
                      </td>
                      <td>
                        <InlineTrustBadge username={s.username} />
                      </td>
                      <td>
                        <button
                          className="sl-delete-btn"
                          onClick={() => removeStudent(s.username)}
                          disabled={deleting === s.username}
                        >
                          {deleting === s.username ? (
                            <span className="sl-btn-spinner" />
                          ) : (
                            <Trash2 size={13} />
                          )}
                          {deleting === s.username ? "Deleting…" : "Delete"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* ── Success modal ── */}
      {showSuccess && (
        <div className="sl-modal-overlay" onClick={() => setShowSuccess(false)}>
          <div className="sl-modal" onClick={e => e.stopPropagation()}>
            <div className="sl-modal-icon"><CheckCircle2 size={44} /></div>
            <h3>Student Removed</h3>
            <p>The student has been successfully removed from the system.</p>
            <button className="sl-btn-primary" onClick={() => setShowSuccess(false)}>
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
