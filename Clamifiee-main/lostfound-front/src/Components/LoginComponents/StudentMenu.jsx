import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllStudents } from "../../Services/LoginService";
import TrustBadge from "../TrustComponents/TrustBadge";
import NotificationBell from "../NotificationComponents/NotificationBell";
import SavedPanel from "../SavedComponents/SavedPanel";
import { FaFacebookF, FaLinkedinIn, FaYoutube, FaInstagram } from "react-icons/fa";
import "../dark-theme.css";
import "./StudentMenu.dark.css";
import { API_URL } from "../../config";

const NAV_LINKS = [
  { label: "Lost Items",  sub: "View & report", icon: "🔍", path: "/LostItemReport"  },
  { label: "Found Items", sub: "View & claim",  icon: "📦", path: "/FoundItemReport" },
  { label: "Chat",        sub: "Messages",      icon: "💬", path: "/ChatMessage"     },
];

const QUICK_ACTIONS = [
  { icon: "🔍", label: "Report Lost",  desc: "Lost something?",    path: "/LostItemEntry",  color: "#ff5c5c" },
  { icon: "📦", label: "Report Found", desc: "Found something?",   path: "/FoundItemEntry", color: "#10d98a" },
  { icon: "📋", label: "My Lost Items",desc: "Track your reports", path: "/LostItemReport", color: "#7c5cfc" },
  { icon: "🎁", label: "Found Items",  desc: "Browse & claim",     path: "/FoundItemReport",color: "#4da6ff" },
];

export default function StudentMenu() {
  const navigate = useNavigate();
  const loggedInUsername = localStorage.getItem("username") || "";

  const [user, setUser]           = useState({ name: loggedInUsername, email: "" });
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [onlineCount, setOnlineCount] = useState(0);

  useEffect(() => {
    if (!loggedInUsername) return;
    getAllStudents()
      .then(r => {
        const found = (r.data || []).find(u => u.username === loggedInUsername);
        if (found) setUser({ name: found.username, email: found.email || "" });
      })
      .catch(() => {});
    fetch(`${API_URL}/lostfound/online-users`, { credentials: "include" })
      .then(r => r.json())
      .then(data => setOnlineCount(Array.isArray(data) ? data.length : 0))
      .catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLogout = () => { localStorage.clear(); navigate("/"); };

  return (
    <div className="sm-root">

      {/* ── Navbar ── */}
      <header className="sm-nav">
        <div className="sm-nav-left">
          <button className="sm-hamburger" onClick={() => setMobileNav(p => !p)}>☰</button>
          <div className="sm-brand">◈ Clamifiee</div>
        </div>

        <nav className={`sm-nav-links ${mobileNav ? "sm-nav-links--open" : ""}`}>
          {NAV_LINKS.map(n => (
            <button key={n.path} className="sm-nav-link" onClick={() => { navigate(n.path); setMobileNav(false); }}>
              <span>{n.icon}</span> {n.label}
            </button>
          ))}
        </nav>

        <div className="sm-nav-right">
          <NotificationBell username={loggedInUsername} />
          <div className="sm-profile-wrap">
            <button className="sm-profile-btn" onClick={() => setProfileOpen(p => !p)}>
              <div className="sm-avatar">{user.name.charAt(0).toUpperCase()}</div>
              <span className="sm-profile-name">{user.name.split(" ")[0]}</span>
              <span className="sm-caret">{profileOpen ? "▲" : "▼"}</span>
            </button>

            {profileOpen && (
              <>
                <div className="sm-profile-overlay" onClick={() => setProfileOpen(false)} />
                <div className="sm-profile-card">
                  <div className="sm-profile-card-top">
                    <div className="sm-profile-avatar-lg">{user.name.charAt(0).toUpperCase()}</div>
                    <div>
                      <div className="sm-profile-card-name">{user.name}</div>
                      <div className="sm-profile-card-email">{user.email}</div>
                    </div>
                  </div>
                  <div className="sm-profile-trust">
                    <TrustBadge username={user.name} size="medium" />
                  </div>
                  <button className="sm-logout-btn" onClick={handleLogout}>Sign out</button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="sm-hero">
        <div className="sm-hero-orb sm-hero-orb--1" />
        <div className="sm-hero-orb sm-hero-orb--2" />
        <div className="sm-hero-inner">
          <div className="sm-hero-pill">
            <span className="sm-hero-dot" />
            Welcome back, {user.name.split(" ")[0]}
            {onlineCount > 0 && (
              <span style={{ marginLeft: 8, background: "rgba(16,217,138,.15)", color: "#10d98a", fontSize: 11, fontWeight: 700, padding: "1px 8px", borderRadius: 999 }}>
                {onlineCount} online
              </span>
            )}
          </div>
          <h1 className="sm-hero-h1">
            Never Lose Track of<br />
            <span className="sm-hero-gradient">Your Belongings</span>
          </h1>
          <p className="sm-hero-sub">
            Report lost items, track found belongings and connect with students — all in one place.
          </p>
          <div className="sm-hero-cta">
            <button className="sm-btn-primary" onClick={() => navigate("/LostItemEntry")}>
              🔍 Report Lost Item
            </button>
            <button className="sm-btn-ghost" onClick={() => navigate("/FoundItemEntry")}>
              📦 Report Found Item
            </button>
          </div>
        </div>
      </section>

      {/* ── Quick actions ── */}
      <section className="sm-section">
        <div className="sm-section-label">Quick Actions</div>
        <div className="sm-quick-grid">
          {QUICK_ACTIONS.map(a => (
            <button key={a.path} className="sm-quick-card" onClick={() => navigate(a.path)}>
              <div className="sm-quick-icon" style={{ background: a.color + "20", color: a.color }}>{a.icon}</div>
              <div>
                <div className="sm-quick-label">{a.label}</div>
                <div className="sm-quick-desc">{a.desc}</div>
              </div>
              <span className="sm-quick-arrow">→</span>
            </button>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="sm-section sm-section--alt">
        <div className="sm-section-label">Platform Features</div>
        <div className="sm-features-grid">
          {[
            { icon: "🤖", title: "AI Matching",      desc: "Fuzzy logic engine matches your lost items with found reports automatically." },
            { icon: "🛡️", title: "Verified Claims",  desc: "Answer verification questions to prove ownership before handover." },
            { icon: "🔔", title: "Live Alerts",      desc: "Get instant WebSocket notifications when a match is found." },
            { icon: "💬", title: "In-app Chat",      desc: "Message finders directly with @mention support and emoji reactions." },
            { icon: "📍", title: "Campus Zones",     desc: "Tag items to Library, Canteen, CS Block and more for precise matching." },
            { icon: "🏆", title: "Trust Score",      desc: "Build your trust tier through positive interactions on campus." },
          ].map((f, i) => (
            <div className="sm-feature-card" key={i}>
              <div className="sm-feature-icon">{f.icon}</div>
              <div className="sm-feature-title">{f.title}</div>
              <div className="sm-feature-desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Saved panel ── */}
      <section className="sm-section">
        <div className="sm-section-label">Saved Searches &amp; Bookmarks</div>
        <SavedPanel />
      </section>

      {/* ── Footer ── */}
      <footer className="dk-footer">
        <div className="dk-footer-inner">
          <div style={{ flex: 1, minWidth: 180 }}>
            <div className="dk-footer-brand">Clamifiee</div>
            <p className="dk-footer-tagline">Campus Lost &amp; Found — smarter, faster, safer.</p>
            <div className="dk-footer-socials">
              {[FaFacebookF, FaLinkedinIn, FaYoutube, FaInstagram].map((Icon, i) => (
                <div className="dk-social" key={i}><Icon /></div>
              ))}
            </div>
          </div>
          {[
            { title: "Product", links: ["Features", "How it works", "Pricing"] },
            { title: "Support", links: ["Help & FAQ", "Contact", "Report a problem"] },
            { title: "Campus",  links: ["About", "Team", "Privacy & Terms"] },
          ].map(col => (
            <div key={col.title}>
              <div className="dk-footer-col-title">{col.title}</div>
              {col.links.map(l => <div className="dk-footer-link" key={l}>{l}</div>)}
            </div>
          ))}
        </div>
        <div className="dk-footer-bottom">© 2025 Clamifiee. All rights reserved.</div>
      </footer>
    </div>
  );
}
