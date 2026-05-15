import React, { useEffect, useState } from "react";
import { getAllMatchedItems } from "../../Services/MatchItemService";
import { useNavigate } from "react-router-dom";
import "./MatchItem.css";

const MatchItemList = () => {
  const [matches, setMatches] = useState([]);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    getAllMatchedItems()
      .then((res) => {
        setMatches(res.data);
      })
      .catch(() => {
        setError("Failed to load matched items");
      });
  }, []);

  // Filter logic for the search bar
  const filteredMatches = matches.filter((item) =>
    item.itemName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="match-dashboard">
      {/* Dark Sidebar Section */}
      <aside className="match-sidebar">
        <div className="sidebar-content">
          <h3 className="sidebar-title">Reasoning</h3>
          <p className="sidebar-desc">
            Let me check the current state of the MatchItemCard component to see why the email isn't displaying.
          </p>
          <div className="sidebar-work-info">Worked with 3 files &gt;</div>
          <div className="sidebar-update-list">
            <p>I've updated the reporter information section to improve visibility. The changes include:</p>
            <ol>
              <li>Changed color of the email link for better visibility</li>
              <li>Added <strong>break-all</strong> class to prevent overflow</li>
              <li>Increased gap spacing for readability</li>
            </ol>
          </div>
        </div>
        <button className="match-back-btn" onClick={() => navigate("/AdminMenu")}>
          ← Back to Menu
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="match-main">
        <header className="match-results-header">
          <h1 className="match-main-title">Lost & Found Match Results</h1>
          <p className="match-count-text">We found {filteredMatches.length} potential matches for your item</p>
        </header>

        {/* Blue Info Banner */}
        <div className="match-how-it-works">
          <span className="info-icon">ⓘ</span>
          <div className="info-text">
            <strong>How matching works</strong>
            <p>Our system automatically matches lost and found items based on description, location, date, and category. Higher match percentages indicate better matches.</p>
          </div>
        </div>

        {/* Filters and Search Row */}
        <div className="match-controls-row">
          <div className="match-search-wrapper">
            <span className="search-icon">🔍</span>
            <input 
              type="text" 
              placeholder="Search items..." 
              className="match-search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="match-dropdowns">
            <select className="match-select"><option>All Categories</option></select>
            <select className="match-select"><option>All Status</option></select>
            <select className="match-select"><option>Best Match</option></select>
          </div>
        </div>

        {/* Dynamic Cards List */}
        <div className="match-cards-container">
          {error ? (
            <p className="match-error">{error}</p>
          ) : filteredMatches.length === 0 ? (
            <p className="match-no-data">No matches found.</p>
          ) : (
            filteredMatches.map((item, index) => (
              <div key={index} className="match-item-card">
                <div className="card-inner-flex">
                  <div className="item-image-box">
                    <div className="img-placeholder">📦</div>
                  </div>
                  
                  <div className="item-info-content">
                    <div className="item-card-header">
                      <h3 className="item-name-title">{item.itemName}</h3>
                      <span className="match-score">92% Match</span>
                    </div>
                    
                    <div className="item-labels-row">
                      <span className="pill-status">Found Item</span>
                      <span className="category-label">📂 {item.category}</span>
                    </div>
                    
                    <p className="item-description">
                      Item IDs: {item.matchItemId.lostItemId} (Lost) & {item.matchItemId.foundItemId} (Found).
                    </p>
                    
                    <div className="item-meta-data">
                      <span>📍 Found Location</span>
                      <span>📅 Mar 27, 2026</span>
                    </div>
                  </div>
                </div>

                {/* Reporter Detail Box */}
                <div className="reporter-grey-box">
                  <p className="reported-by-label">Reported by:</p>
                  <div className="reporter-profile-flex">
                    <span className="avatar-icon">👤</span>
                    <span className="reporter-name">{item.foundUsername}</span>
                  </div>
                  <span className="email-icon-placeholder">✉️</span>
                </div>

                <button className="claim-item-button">
                  Claim This Item
                </button>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default MatchItemList;