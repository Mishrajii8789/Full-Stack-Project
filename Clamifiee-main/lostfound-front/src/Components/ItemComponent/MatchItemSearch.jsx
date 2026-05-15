import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getLostItemById } from "../../Services/LostItemService";
import { getMatchingFoundItems } from "../../Services/FoundItemService";
import { saveMatchItem } from "../../Services/MatchItemService";
import "./MatchItem.css";

const MatchItemSearch = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [lostItem, setLostItem] = useState(null);
  const [foundItems, setFoundItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [claimedIds, setClaimedIds] = useState([]);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (!id) { setError("Invalid lost item id"); setLoading(false); return; }

    Promise.all([getLostItemById(id), getMatchingFoundItems(id)])
      .then(([lostRes, foundRes]) => {
        setLostItem(lostRes.data);
        setFoundItems(foundRes.data || []);
      })
      .catch(() => setError("Failed to load matching items"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleClaim = (foundItem) => {
    if (!lostItem || claimedIds.includes(foundItem.foundItemId)) return;

    const matchData = {
      lostItemId: id,
      foundItemId: foundItem.foundItemId,
      itemName: foundItem.foundItemName,
      category: foundItem.category,
      lostUsername: lostItem.username,
      foundUsername: foundItem.username,
    };

    saveMatchItem(matchData)
      .then(() => {
        setClaimedIds((prev) => [...prev, foundItem.foundItemId]);
        setSuccessMsg(`"${foundItem.foundItemName}" claimed successfully!`);
        setTimeout(() => setSuccessMsg(""), 3000);
      })
      .catch(() => {
        setError("Claim failed. Please try again.");
        setTimeout(() => setError(""), 3000);
      });
  };

  const isClaimed = (item) => item.status || claimedIds.includes(item.foundItemId);

  return (
    <div className="match-dashboard-full">
      <main className="match-main">
        <header className="match-results-header">
          <div className="header-top-row">
             <h1 className="match-main-title">Matching Found Items</h1>
             <button className="match-back-btn-top" onClick={() => navigate("/LostItemReport")}>
                ← Back to Reports
             </button>
          </div>
          <p className="match-count-text">Found {foundItems.length} potential matches for your report</p>
        </header>

        {/* Info Banner */}
        {lostItem && (
          <div className="match-how-it-works">
            <span className="info-icon">🔍</span>
            <div className="info-text">
              <strong>Your Reported Item</strong>
              <p>{lostItem.lostItemName} | Category: {lostItem.category}</p>
            </div>
          </div>
        )}

        {/* Success/Error Toasts */}
        {successMsg && <div className="match-success-toast">✅ {successMsg}</div>}
        {error && <div className="match-error-toast">⚠️ {error}</div>}

        <div className="match-cards-container">
          {loading ? (
            <p className="match-no-data">Scanning Database...</p>
          ) : foundItems.length === 0 ? (
            <div className="match-empty">
              <p>No matching items found for "{lostItem?.lostItemName}"</p>
            </div>
          ) : (
            foundItems.map((item) => (
              <div key={item.foundItemId} className={`match-item-card ${isClaimed(item) ? "card-claimed" : ""}`}>
                <div className="card-inner-flex">
                  <div className="item-image-box">
                    <div className="img-placeholder">📦</div>
                  </div>
                  
                  <div className="item-info-content">
                    <div className="item-card-header">
                      <h3 className="item-name-title">{item.foundItemName}</h3>
                      <span className="match-score">94% Match</span>
                    </div>
                    
                    <div className="item-labels-row">
                      <span className="pill-status">Found Item</span>
                      <span className="category-label">📂 {item.category}</span>
                    </div>
                    
                    <p className="item-description">
                      This item was found at <strong>{item.location}</strong>. 
                    </p>
                    
                    <div className="item-meta-data">
                      <span>📍 {item.location}</span>
                      <span>📅 {item.foundDate}</span>
                    </div>
                  </div>
                </div>

                <div className="reporter-grey-box">
                  <p className="reported-by-label">Found By:</p>
                  <div className="reporter-profile-flex">
                    <span className="avatar-icon">👤</span>
                    <span className="reporter-name">{item.username}</span>
                  </div>
                </div>

                <button 
                  className={`claim-item-button ${isClaimed(item) ? "btn-disabled" : ""}`}
                  onClick={() => handleClaim(item)}
                  disabled={isClaimed(item)}
                >
                  {isClaimed(item) ? "Already Claimed" : "Claim This Item"}
                </button>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default MatchItemSearch;