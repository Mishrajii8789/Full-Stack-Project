import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllFoundItems } from "../../Services/FoundItemService";
import { getAllLostItems } from "../../Services/LostItemService";
import { getAllMatchedItems } from "../../Services/MatchItemService";
import { getAllStudents } from "../../Services/LoginService";
import NotificationBell from "../NotificationComponents/NotificationBell";
import AdminClaimReview from "../ClaimComponents/AdminClaimReview";
import { getPendingAdminRequests, approveAdminRequest, rejectAdminRequest } from "../../Services/ClaimService";
import Toast from "../Toast";
import "./AdminMenu.css";
import { API_URL } from "../../config";

const BASE_URL = API_URL;
const SUPER_ADMIN = "KrishnaDas";

const STAT_COLORS = ["#7c5cfc", "#10d98a", "#f5a623", "#4da6ff", "#ff5c5c"];
const STAT_BG     = ["rgba(124,92,252,.15)", "rgba(16,217,138,.1)", "rgba(245,166,35,.1)", "rgba(77,166,255,.1)", "rgba(255,92,92,.1)"];
const STAT_ICONS  = ["🔍", "📦", "🔗", "👥", "🟢"];

function StatCard({ label, value, icon, color, bg, loading }) {
  return (
    <div className="am-stat" style={{ "--stat-color": color, "--stat-bg": bg }}>
      <div className="am-stat-icon">{icon}</div>
      <div className="am-stat-body">
        <div className="am-stat-value">{loading ? <span className="am-stat-loading" /> : value}</div>
        <div className="am-stat-label">{label}</div>
      </div>
    </div>
  );
}

function BarChart({ data, maxVal }) {
  return (
    <div className="am-bar-list">
      {data.map((item, i) => (
        <div key={i} className="am-bar-row">
          <span className="am-bar-label">{item.name}</span>
          <div className="am-bar-track">
            <div className="am-bar-fill" style={{ width: `${(item.value / maxVal) * 100}%`, background: `hsl(${i * 55 + 220}, 70%, 55%)` }} />
          </div>
          <span className="am-bar-count">{item.value}</span>
        </div>
      ))}
    </div>
  );
}

const NAV_ITEMS = [
  { label: "Lost Items",  sub: "View & manage", icon: "🔍", path: "/LostItemReport"  },
  { label: "Found Items", sub: "View & manage", icon: "📦", path: "/FoundItemReport" },
  { label: "Chat",        sub: "Messages",      icon: "💬", path: "/ChatMessage"     },
  { label: "Students",    sub: "Manage users",  icon: "👥", path: "/StudentList"     },
];

export default function AdminMenu() {
  const navigate = useNavigate();
  const loggedInUsername = localStorage.getItem("username") || "";
  const isSuperAdmin = loggedInUsername === SUPER_ADMIN;

  const [admin, setAdmin]                 = useState({ name: loggedInUsername, email: "" });
  const [profileOpen, setProfileOpen]     = useState(false);
  const [activeTab, setActiveTab]         = useState("overview");
  const [loading, setLoading]             = useState(true);
  const [stats, setStats]                 = useState({ totalLost: 0, totalFound: 0, totalMatched: 0, totalStudents: 0, onlineUsers: 0 });
  const [categoryStats, setCategoryStats] = useState([]);
  const [locationStats, setLocationStats] = useState([]);
  const [recentItems, setRecentItems]     = useState([]);
  const [adminRequests, setAdminRequests] = useState([]);
  const [toast, setToast]                 = useState(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [lostRes, foundRes, matchedRes, studentsRes, onlineRes] = await Promise.allSettled([
        getAllLostItems(), getAllFoundItems(), getAllMatchedItems(), getAllStudents(),
        fetch(`${API_URL}/lostfound/online-users`, { credentials: "include" }).then(r => r.json())
      ]);

      const lost     = lostRes.status     === "fulfilled" ? lostRes.value.data     || [] : [];
      const found    = foundRes.status    === "fulfilled" ? foundRes.value.data    || [] : [];
      const matched  = matchedRes.status  === "fulfilled" ? matchedRes.value.data  || [] : [];
      const students = studentsRes.status === "fulfilled" ? studentsRes.value.data || [] : [];
      const online   = onlineRes.status   === "fulfilled" ? (Array.isArray(onlineRes.value) ? onlineRes.value.length : 0) : 0;

      const me = students.find(u => u.username === loggedInUsername);
      if (me) setAdmin({ name: me.username, email: me.email || "" });

      setStats({ totalLost: lost.length, totalFound: found.length, totalMatched: matched.length, totalStudents: students.length, onlineUsers: online });

      if (isSuperAdmin) {
        try { const r = await getPendingAdminRequests(); setAdminRequests(r.data || []); }
        catch { setAdminRequests([]); }
      }

      const catMap = {};
      [...lost, ...found].forEach(i => { const c = i.category || "Other"; catMap[c] = (catMap[c] || 0) + 1; });
      setCategoryStats(Object.entries(catMap).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6));

      const locMap = {};
      [...lost, ...found].forEach(i => { const l = i.location || "Unknown"; locMap[l] = (locMap[l] || 0) + 1; });
      setLocationStats(Object.entries(locMap).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6));

      setRecentItems([...lost, ...found]
        .sort((a, b) => new Date(b.createdAt || b.lostDate || b.foundDate || 0) - new Date(a.createdAt || a.lostDate || a.foundDate || 0))
        .slice(0, 8));
    } catch {}
    finally { setLoading(false); }
  };

  const handleApproveAdmin = async (id) => {
    try {
      await approveAdminRequest(id);
      setAdminRequests(prev => prev.filter(r => r.id !== id));
      setToast({ message: "Admin request approved successfully.", type: "success" });
    } catch (e) {
      setToast({ message: e.response?.data?.message || "Approval failed.", type: "error" });
    }
  };

  const handleRejectAdmin = async (id) => {
    const reason = window.prompt("Enter rejection reason:");
    if (!reason) return;
    try {
      await rejectAdminRequest(id, reason);
      setAdminRequests(prev => prev.filter(r => r.id !== id));
      setToast({ message: "Admin request rejected.", type: "info" });
    } catch (e) {
      setToast({ message: e.response?.data?.message || "Rejection failed.", type: "error" });
    }
  };

  const exportReport = () => {
    const blob = new Blob([JSON.stringify({ stats, categoryStats, locationStats, generatedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `claimify-report-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
  };

  const handleLogout = () => { localStorage.clear(); navigate("/"); };

  const maxCat = Math.max(...categoryStats.map(i => i.value), 1);

  return (
    <div className="am-root">

      {/* ── Sidebar ── */}
      <aside className="am-sidebar">
        <div className="am-sidebar-brand">
          <span className="am-brand-logo">C</span>
          <span className="am-brand-name">Clamifiee</span>
        </div>

        <nav className="am-sidebar-nav">
          {[
            { id: "overview",  icon: "📊", label: "Overview" },
            { id: "claims",    icon: "📋", label: "Claim Reviews" },
            { id: "analytics", icon: "📈", label: "Analytics" },
          ].map(t => (
            <button key={t.id} className={`am-nav-item ${activeTab === t.id ? "am-nav-item--active" : ""}`} onClick={() => setActiveTab(t.id)}>
              <span className="am-nav-icon">{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}

          {isSuperAdmin && (
            <button className={`am-nav-item ${activeTab === "approvals" ? "am-nav-item--active" : ""}`} onClick={() => setActiveTab("approvals")}>
              <span className="am-nav-icon">🔐</span>
              <span>Admin Approvals</span>
              {adminRequests.length > 0 && (
                <span style={{ marginLeft: "auto", background: "#ef4444", color: "#fff", fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 999 }}>
                  {adminRequests.length}
                </span>
              )}
            </button>
          )}

          <div className="am-nav-divider" />

          {NAV_ITEMS.map(n => (
            <button key={n.path} className="am-nav-item" onClick={() => navigate(n.path)}>
              <span className="am-nav-icon">{n.icon}</span>
              <span>{n.label}</span>
            </button>
          ))}
        </nav>

        <div className="am-sidebar-footer">
          <div className="am-profile-row" onClick={() => setProfileOpen(p => !p)}>
            <div className="am-avatar">{admin.name.charAt(0).toUpperCase()}</div>
            <div className="am-profile-info">
              <div className="am-profile-name">{admin.name}</div>
              <div className="am-profile-role">{isSuperAdmin ? "Super Admin" : "Administrator"}</div>
            </div>
            <span className="am-profile-caret">{profileOpen ? "▲" : "▼"}</span>
          </div>
          {profileOpen && (
            <div className="am-profile-menu">
              {admin.email && <div className="am-profile-email">{admin.email}</div>}
              <button className="am-logout-btn" onClick={handleLogout}>Sign out</button>
            </div>
          )}
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="am-main">
        <header className="am-topbar">
          <div className="am-topbar-left">
            <h1 className="am-page-title">
              {activeTab === "overview"  && "Dashboard Overview"}
              {activeTab === "claims"    && "Claim Reviews"}
              {activeTab === "analytics" && "Analytics & Insights"}
              {activeTab === "approvals" && "Admin Approval Requests"}
            </h1>
            <span className="am-page-date">{new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
          </div>
          <div className="am-topbar-right">
            <button className="am-export-btn" onClick={exportReport}>⬇ Export</button>
            <button className="am-refresh-btn" onClick={loadData}>↻ Refresh</button>
            <NotificationBell username={loggedInUsername} />
          </div>
        </header>

        <div className="am-content">

          {/* ── OVERVIEW ── */}
          {activeTab === "overview" && (
            <>
              <div className="am-stats-grid">
                <StatCard label="Total Lost"    value={stats.totalLost}     icon={STAT_ICONS[0]} color={STAT_COLORS[0]} bg={STAT_BG[0]} loading={loading} />
                <StatCard label="Total Found"   value={stats.totalFound}    icon={STAT_ICONS[1]} color={STAT_COLORS[1]} bg={STAT_BG[1]} loading={loading} />
                <StatCard label="Matched"       value={stats.totalMatched}  icon={STAT_ICONS[2]} color={STAT_COLORS[2]} bg={STAT_BG[2]} loading={loading} />
                <StatCard label="Students"      value={stats.totalStudents} icon={STAT_ICONS[3]} color={STAT_COLORS[3]} bg={STAT_BG[3]} loading={loading} />
                <StatCard label="Online Now"    value={stats.onlineUsers}   icon={STAT_ICONS[4]} color={STAT_COLORS[4]} bg={STAT_BG[4]} loading={loading} />
              </div>

              <div className="am-section-title">Quick Actions</div>
              <div className="am-quick-grid">
                {NAV_ITEMS.map(n => (
                  <button key={n.path} className="am-quick-card" onClick={() => navigate(n.path)}>
                    <span className="am-quick-icon">{n.icon}</span>
                    <div><div className="am-quick-label">{n.label}</div><div className="am-quick-sub">{n.sub}</div></div>
                    <span className="am-quick-arrow">→</span>
                  </button>
                ))}
              </div>

              <div className="am-section-title">Recent Activity</div>
              <div className="am-activity-card">
                {loading ? (
                  <div className="am-loading-rows">{[1,2,3,4].map(i => <div key={i} className="am-loading-row" />)}</div>
                ) : recentItems.length === 0 ? (
                  <div className="am-no-data">No recent activity</div>
                ) : recentItems.map((item, i) => {
                  const isLost = !!item.lostItemId;
                  const imgUrl = item.imagePath?.trim() ? `${BASE_URL}${item.imagePath}` : null;
                  return (
                    <div key={i} className="am-activity-row">
                      <div className="am-activity-thumb">
                        {imgUrl ? <img src={imgUrl} alt="" onError={e => e.target.style.display = "none"} /> : <span>{isLost ? "🔍" : "📦"}</span>}
                      </div>
                      <div className="am-activity-info">
                        <div className="am-activity-name">{item.lostItemName || item.foundItemName}</div>
                        <div className="am-activity-meta">
                          {item.location && <span>📍 {item.location}</span>}
                          <span>👤 {item.username}</span>
                          <span>📅 {item.lostDate || item.foundDate || "—"}</span>
                        </div>
                      </div>
                      <div className="am-activity-badges">
                        <span className={`am-badge ${isLost ? "am-badge--lost" : "am-badge--found"}`}>{isLost ? "Lost" : "Found"}</span>
                        <span className={`am-badge ${item.status ? "am-badge--resolved" : "am-badge--pending"}`}>{item.itemStatus || (item.status ? "Resolved" : "Pending")}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ── CLAIMS ── */}
          {activeTab === "claims" && (
            <>
              <div className="am-section-title">Pending Claim Reviews</div>
              <AdminClaimReview />
            </>
          )}

          {/* ── APPROVALS ── */}
          {activeTab === "approvals" && (
            <>
              <div className="am-section-title">Pending Admin Requests</div>
              <div className="am-activity-card">
                {adminRequests.length === 0 ? (
                  <div className="am-no-data">✅ No pending admin approval requests</div>
                ) : adminRequests.map(req => (
                  <div key={req.id} className="am-activity-row">
                    <div className="am-activity-thumb"><span style={{ fontSize: 22 }}>👤</span></div>
                    <div className="am-activity-info">
                      <div className="am-activity-name">{req.username}</div>
                      <div className="am-activity-meta">
                        <span>📧 {req.email}</span>
                        <span>👤 {req.personalName}</span>
                        <span>📅 {req.requestedAt?.slice(0, 10)}</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                      <button onClick={() => handleApproveAdmin(req.id)}
                        style={{ background: "#10b981", color: "#fff", border: "none", borderRadius: 8, padding: "7px 16px", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
                        ✅ Approve
                      </button>
                      <button onClick={() => handleRejectAdmin(req.id)}
                        style={{ background: "#fee2e2", color: "#b91c1c", border: "none", borderRadius: 8, padding: "7px 16px", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
                        ❌ Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ── ANALYTICS ── */}
          {activeTab === "analytics" && (
            <div className="am-analytics-grid">
              <div className="am-analytics-card">
                <div className="am-analytics-card-title">Top Categories</div>
                {loading ? <div className="am-no-data">Loading…</div>
                  : categoryStats.length === 0 ? <div className="am-no-data">No data yet</div>
                  : <BarChart data={categoryStats} maxVal={maxCat} />}
              </div>
              <div className="am-analytics-card">
                <div className="am-analytics-card-title">Campus Hotspots</div>
                {loading ? <div className="am-no-data">Loading…</div>
                  : locationStats.length === 0 ? <div className="am-no-data">No data yet</div>
                  : (
                    <div className="am-hotspot-list">
                      {locationStats.map((l, i) => (
                        <div key={i} className="am-hotspot-row">
                          <span className="am-hotspot-rank">#{i + 1}</span>
                          <span className="am-hotspot-name">📍 {l.name}</span>
                          <span className="am-hotspot-count">{l.value} items</span>
                        </div>
                      ))}
                    </div>
                  )}
              </div>
              <div className="am-analytics-card am-analytics-card--wide">
                <div className="am-analytics-card-title">Summary</div>
                <div className="am-summary-grid">
                  <div className="am-summary-item"><div className="am-summary-val">{stats.totalLost + stats.totalFound}</div><div className="am-summary-lbl">Total Reports</div></div>
                  <div className="am-summary-item">
                    <div className="am-summary-val">{stats.totalLost + stats.totalFound > 0 ? Math.round((stats.totalMatched / (stats.totalLost + stats.totalFound)) * 100) : 0}%</div>
                    <div className="am-summary-lbl">Match Rate</div>
                  </div>
                  <div className="am-summary-item"><div className="am-summary-val">{stats.totalMatched}</div><div className="am-summary-lbl">Successful Matches</div></div>
                  <div className="am-summary-item"><div className="am-summary-val">{stats.totalStudents}</div><div className="am-summary-lbl">Registered Users</div></div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
