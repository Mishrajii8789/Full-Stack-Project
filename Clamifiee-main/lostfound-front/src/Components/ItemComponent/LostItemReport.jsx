import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllLostItems } from "../../Services/LostItemService";
import ItemStatusBadge from "./ItemStatusBadge";
import SuggestedMatches from "../MatchComponents/SuggestedMatches";
import ClaimVerificationForm from "../ClaimComponents/ClaimVerificationForm";
import Toast from "../Toast";
import "./ItemReport.css";
import "./LostItemReport.css";
import { API_URL } from "../../config";

const BASE = API_URL;

function SkeletonCard() {
  return (
    <div className="ir-skeleton">
      <div className="ir-skeleton-img" />
      <div className="ir-skeleton-body">
        <div className="ir-skeleton-line ir-skeleton-line--wide" />
        <div className="ir-skeleton-line ir-skeleton-line--med" />
        <div className="ir-skeleton-line ir-skeleton-line--narrow" />
      </div>
    </div>
  );
}

export default function LostItemReport() {
  const navigate = useNavigate();
  const [items, setItems]             = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState("");
  const [filterCat, setFilterCat]     = useState("");
  const [expandedId, setExpandedId]   = useState(null);
  const [claimTarget, setClaimTarget] = useState(null);
  const [toast, setToast]             = useState(null);

  const isAdmin = (localStorage.getItem("role") || "").toLowerCase() === "admin";

  useEffect(() => {
    const username = localStorage.getItem("username") || "";
    const role     = (localStorage.getItem("role") || "").toLowerCase();
    const isAdminUser = role === "admin";
    getAllLostItems()
      .then(r => {
        const data = r.data || [];
        setItems(isAdminUser ? data : data.filter(i => i.username === username));
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const categories = [...new Set(items.map(i => i.category).filter(Boolean))];

  const filtered = items.filter(i => {
    const matchSearch = !search ||
      i.lostItemName?.toLowerCase().includes(search.toLowerCase()) ||
      i.location?.toLowerCase().includes(search.toLowerCase()) ||
      i.brand?.toLowerCase().includes(search.toLowerCase());
    const matchCat = !filterCat || i.category === filterCat;
    return matchSearch && matchCat;
  });

  const goBack = () => navigate(isAdmin ? "/AdminMenu" : "/StudentMenu");

  return (
    <div className="ir-page">
      {/* ── Navbar ── */}
      <header className="ir-nav">
        <div className="ir-nav-left">
          <button className="ir-back" onClick={goBack}>← Back</button>
          <div className="ir-nav-title">
            <span className="ir-nav-dot ir-nav-dot--lost" />
            Lost Items
          </div>
        </div>
        <div className="ir-nav-right">
          <span className="ir-count-pill">{filtered.length} item{filtered.length !== 1 ? "s" : ""}</span>
          {!isAdmin && (
            <button className="ir-report-btn" onClick={() => navigate("/LostItemEntry")}>
              + Report Lost
            </button>
          )}
        </div>
      </header>

      {/* ── Filters ── */}
      <div className="ir-filters">
        <div className="ir-search-box">
          <span className="ir-search-icon">🔍</span>
          <input
            placeholder="Search by name, location, brand…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && <button className="ir-clear" onClick={() => setSearch("")}>✕</button>}
        </div>
        <select className="ir-select" value={filterCat} onChange={e => setFilterCat(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* ── Grid ── */}
      <main className="ir-main">
        {loading ? (
          <div className="ir-grid">
            {[1,2,3,4,5,6].map(i => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="ir-empty">
            <div className="ir-empty-icon">🔍</div>
            <h3>No lost items found</h3>
            <p>{search || filterCat ? "Try adjusting your filters." : "No items have been reported yet."}</p>
            {!isAdmin && (
              <button className="ir-report-btn" onClick={() => navigate("/LostItemEntry")}>
                Report a Lost Item
              </button>
            )}
          </div>
        ) : (
          <div className="ir-grid">
            {filtered.map(item => {
              const imgUrl = item.imagePath?.trim() ? `${BASE}${item.imagePath}` : null;
              const isResolved = item.status === true;
              const isExpanded = expandedId === item.lostItemId;

              return (
                <article className="ir-card" key={item.lostItemId}>
                  {/* Image */}
                  <div className="ir-card-img">
                    {imgUrl ? (
                      <img src={imgUrl} alt={item.lostItemName}
                        onError={e => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }} />
                    ) : null}
                    <div className="ir-card-img-placeholder" style={{ display: imgUrl ? "none" : "flex" }}>
                      🔍
                    </div>
                    <div className="ir-card-img-overlay">
                      <ItemStatusBadge status={item.itemStatus || (isResolved ? "RETURNED" : "REPORTED")} size="sm" />
                    </div>
                  </div>

                  {/* Body */}
                  <div className="ir-card-body">
                    <div className="ir-card-meta-top">
                      <span className="ir-card-id">#{item.lostItemId}</span>
                      <span className="ir-card-user">@{item.username}</span>
                    </div>

                    <h3 className="ir-card-title">{item.lostItemName}</h3>

                    <div className="ir-card-chips">
                      {item.category && <span className="ir-chip ir-chip--purple">{item.category}</span>}
                      {item.color    && <span className="ir-chip ir-chip--grey">{item.color}</span>}
                      {item.brand    && <span className="ir-chip ir-chip--grey">{item.brand}</span>}
                    </div>

                    <div className="ir-card-details">
                      <div className="ir-detail-row">
                        <span className="ir-detail-icon">📍</span>
                        <span>{item.location || "Location not specified"}</span>
                      </div>
                      <div className="ir-detail-row">
                        <span className="ir-detail-icon">📅</span>
                        <span>{item.lostDate || "Date not available"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="ir-card-footer">
                    <button
                      className={`ir-btn ${isResolved ? "ir-btn--resolved" : "ir-btn--lost"}`}
                      disabled={isResolved}
                      onClick={() => !isResolved && setExpandedId(isExpanded ? null : item.lostItemId)}
                    >
                      {isResolved ? "✓ Item Found" : isExpanded ? "▲ Hide Matches" : "🔍 View Matches"}
                    </button>
                  </div>

                  {/* Matches panel */}
                  {isExpanded && (
                    <div className="ir-matches-panel">
                      <SuggestedMatches
                        lostItemId={item.lostItemId}
                        onClaimClick={foundItem => setClaimTarget({ foundItem, lostItemId: item.lostItemId })}
                      />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="ir-footer">
        <span className="ir-footer-brand">Clamifiee</span>
        <span className="ir-footer-copy">© 2025 Campus Lost &amp; Found</span>
      </footer>

      {claimTarget && (
        <ClaimVerificationForm
          foundItem={claimTarget.foundItem}
          lostItemId={claimTarget.lostItemId}
          onSuccess={() => {
            setItems(prev => prev.map(i =>
              i.lostItemId === claimTarget.lostItemId ? { ...i, itemStatus: "UNDER_VERIFICATION" } : i
            ));
            setClaimTarget(null);
            setToast({ message: "Claim submitted! Admin will review it shortly.", type: "success" });
          }}
          onClose={() => setClaimTarget(null)}
        />
      )}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
