import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaFacebookF, FaLinkedinIn, FaYoutube, FaInstagram } from "react-icons/fa";
import "../dark-theme.css";
import "./LandingPage.css";

const STEPS = [
  { num: "01", icon: "📸", title: "Post Your Item",  desc: "Report a lost or found item with photos, location and description in under 60 seconds." },
  { num: "02", icon: "🤖", title: "Smart Matching",  desc: "Our AI engine scans all reports and instantly surfaces the best matches using fuzzy logic." },
  { num: "03", icon: "🤝", title: "Safe Handover",   desc: "Meet on campus or at the help desk. Verified accounts keep every exchange trustworthy." },
];

const FEATURES = [
  { icon: "🛡️", title: "Verified Claims",  desc: "Dynamic verification questions and proof uploads ensure only the real owner gets the item back." },
  { icon: "🔔", title: "Real-time Alerts", desc: "Instant WebSocket notifications the moment a match is found or a claim is approved." },
  { icon: "📍", title: "Campus Zones",     desc: "Tag items to Library, Canteen, CS Block, Hostel and more for precise zone-based matching." },
  { icon: "💬", title: "In-app Chat",      desc: "Message finders directly with @mention support, emoji reactions and typing indicators." },
  { icon: "🏆", title: "Trust Scores",     desc: "Every user earns a trust tier based on their activity, keeping the community honest." },
  { icon: "🔍", title: "Fuzzy Search",     desc: "Typo-tolerant Levenshtein matching finds items even when names are slightly misspelled." },
];

const STATS = [
  { value: "500+",  label: "Items recovered" },
  { value: "98%",   label: "Match accuracy"  },
  { value: "2min",  label: "Avg report time" },
  { value: "1200+", label: "Active students" },
];

const REVIEWS = [
  { quote: "Found my ID card within hours. Absolutely brilliant!", name: "Aditi Sharma", role: "2nd Year, CSE", avatar: "A", color: "#7c5cfc" },
  { quote: "Got my laptop back in a day. The matching is insane.", name: "Rahul Verma",  role: "3rd Year, ECE", avatar: "R", color: "#10d98a" },
  { quote: "Campus feels so much safer with Clamifiee.",           name: "Neha Patel",   role: "1st Year, MBA", avatar: "N", color: "#4da6ff" },
];

export default function LandingPage() {
  const navigate  = useNavigate();
  const [modal, setModal]       = useState(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="lp-root">

      {/* ── NAV ── */}
      <header className={`lp-nav ${scrolled ? "lp-nav--scrolled" : ""}`}>
        <div className="lp-nav-brand">
          <span className="lp-nav-logo-icon">◈</span>
          Clamifiee
        </div>
        <nav className="lp-nav-links">
          <button onClick={() => setModal("about")}>About</button>
          <button onClick={() => setModal("contact")}>Contact</button>
        </nav>
        <div className="lp-nav-auth">
          <button className="lp-btn-ghost" onClick={() => navigate("/login")}>Log in</button>
          <button className="lp-btn-solid" onClick={() => navigate("/Register")}>Get started</button>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="lp-hero">
        <div className="lp-orb lp-orb--1" />
        <div className="lp-orb lp-orb--2" />
        <div className="lp-orb lp-orb--3" />

        <div className="lp-hero-inner">
          <div className="lp-hero-pill">
            <span className="lp-hero-pill-dot" />
            Built for campus life
          </div>

          <h1 className="lp-hero-h1">
            Never Lose Track of<br />
            <span className="lp-hero-gradient">Your Belongings</span><br />
            Again
          </h1>

          <p className="lp-hero-sub">
            Report lost items, track found belongings and connect with students —
            all in one AI-powered, secure platform.
          </p>

          <div className="lp-hero-cta">
            <button className="lp-btn-solid lp-btn-lg" onClick={() => navigate("/Register")}>
              Start for free →
            </button>
            <button className="lp-btn-ghost lp-btn-lg" onClick={() => navigate("/login")}>
              Sign in
            </button>
          </div>

          <div className="lp-stats-row">
            {STATS.map((s, i) => (
              <div key={i} className="lp-stat-item">
                <span className="lp-stat-value">{s.value}</span>
                <span className="lp-stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lp-hero-visual">
          <div className="lp-terminal">
            <div className="lp-terminal-bar">
              <span className="lp-dot lp-dot--red" />
              <span className="lp-dot lp-dot--amber" />
              <span className="lp-dot lp-dot--green" />
              <span className="lp-terminal-title">clamifiee — match engine</span>
            </div>
            <div className="lp-terminal-body">
              <div className="lp-terminal-line"><span className="lp-t-dim">$</span> scanning lost items...</div>
              <div className="lp-terminal-line lp-terminal-line--delay1"><span className="lp-t-green">✓</span> found 3 potential matches</div>
              <div className="lp-terminal-line lp-terminal-line--delay2"><span className="lp-t-purple">→</span> match score: <span className="lp-t-amber">87%</span> — Black Dell Laptop</div>
              <div className="lp-terminal-line lp-terminal-line--delay3"><span className="lp-t-purple">→</span> match score: <span className="lp-t-amber">72%</span> — Dark Laptop Bag</div>
              <div className="lp-terminal-line lp-terminal-line--delay4"><span className="lp-t-green">✓</span> notification sent to owner</div>
              <div className="lp-terminal-line lp-terminal-line--delay5 lp-terminal-cursor">
                <span className="lp-t-dim">$</span> <span className="lp-cursor-blink">▋</span>
              </div>
            </div>
          </div>

          <div className="lp-float-card lp-float-card--1">
            <span className="lp-float-icon">📦</span>
            <div>
              <div className="lp-float-title">Black Backpack</div>
              <div className="lp-float-sub">Found · Library</div>
            </div>
            <span className="lp-float-badge lp-float-badge--green">87%</span>
          </div>

          <div className="lp-float-card lp-float-card--2">
            <span className="lp-float-icon">🔔</span>
            <div>
              <div className="lp-float-title">Match Found!</div>
              <div className="lp-float-sub">Your lost item has a match</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS BAND ── */}
      <div className="lp-stats-band">
        {STATS.map((s, i) => (
          <div key={i} className="lp-band-stat">
            <span className="lp-band-value">{s.value}</span>
            <span className="lp-band-label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* ── HOW IT WORKS ── */}
      <section className="lp-section">
        <div className="lp-section-inner">
          <div className="dk-section-label">How it works</div>
          <h2 className="dk-section-h2">Three steps to reunite</h2>
          <div className="lp-steps">
            {STEPS.map((s, i) => (
              <div className="lp-step" key={i}>
                <div className="lp-step-num">{s.num}</div>
                <div className="lp-step-icon-wrap">{s.icon}</div>
                <h3 className="lp-step-title">{s.title}</h3>
                <p className="lp-step-desc">{s.desc}</p>
                {i < STEPS.length - 1 && <div className="lp-step-arrow">→</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="lp-section lp-section--alt">
        <div className="lp-section-inner">
          <div className="dk-section-label">Features</div>
          <h2 className="dk-section-h2">Everything you need</h2>
          <div className="lp-features-grid">
            {FEATURES.map((f, i) => (
              <div className="lp-feature-card" key={i}>
                <div className="lp-feature-icon">{f.icon}</div>
                <h3 className="lp-feature-title">{f.title}</h3>
                <p className="lp-feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── REVIEWS ── */}
      <section className="lp-section">
        <div className="lp-section-inner">
          <div className="dk-section-label">Testimonials</div>
          <h2 className="dk-section-h2">What students say</h2>
          <div className="lp-reviews-grid">
            {REVIEWS.map((r, i) => (
              <div className="lp-review-card" key={i}>
                <div className="lp-review-stars">★★★★★</div>
                <p className="lp-review-quote">"{r.quote}"</p>
                <div className="lp-review-author">
                  <div className="lp-review-avatar" style={{ background: r.color }}>{r.avatar}</div>
                  <div>
                    <div className="lp-review-name">{r.name}</div>
                    <div className="lp-review-role">{r.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="lp-cta">
        <div className="lp-cta-orb lp-cta-orb--1" />
        <div className="lp-cta-orb lp-cta-orb--2" />
        <div className="lp-cta-inner">
          <h2 className="lp-cta-h2">Ready to find what you lost?</h2>
          <p className="lp-cta-sub">Join thousands of students already using Clamifiee on campus.</p>
          <button className="lp-btn-solid lp-btn-lg" onClick={() => navigate("/Register")}>
            Create free account →
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="dk-footer">
        <div className="dk-footer-inner">
          <div style={{ flex: 1, minWidth: 200 }}>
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
            { title: "Campus",  links: ["About this project", "Team", "Privacy & Terms"] },
          ].map(col => (
            <div key={col.title}>
              <div className="dk-footer-col-title">{col.title}</div>
              {col.links.map(l => <div className="dk-footer-link" key={l}>{l}</div>)}
            </div>
          ))}
        </div>
        <div className="dk-footer-bottom">© 2025 Clamifiee. All rights reserved.</div>
      </footer>

      {/* ── MODALS ── */}
      {modal && (
        <div className="dk-overlay" onClick={() => setModal(null)}>
          <div className="dk-modal" onClick={e => e.stopPropagation()}>
            <button className="dk-modal-close" onClick={() => setModal(null)}>✕</button>
            {modal === "about" ? (
              <>
                <h2>About Clamifiee</h2>
                <p>Clamifiee is a smart campus lost-and-found platform designed to help students quickly reconnect with their missing belongings. Our AI engine matches reports and notifies the right students instantly.</p>
              </>
            ) : (
              <>
                <h2>Contact Us</h2>
                <p>Have a question or found a bug? Reach out at{" "}
                  <strong style={{ color: "#a78bfa" }}>support.clamifiee@gmail.com</strong>{" "}
                  or visit the campus help desk. We respond within 24 hours.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
