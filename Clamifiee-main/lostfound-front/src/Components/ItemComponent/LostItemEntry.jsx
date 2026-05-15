import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { generateId, saveLostItem, uploadImage } from "../../Services/LostItemService";
import "./EntryForm.css";

const CATEGORIES = ["Electronics","Bags","Accessories","Stationery","Documents","Clothing","Keys","Wallet","Other"];
const COLORS     = ["Black","White","Grey","Red","Blue","Green","Yellow","Brown","Pink","Orange","Purple","Multi"];

export default function LostItemEntry() {
  const navigate = useNavigate();
  const [form, setForm]           = useState({ lostItemName:"", category:"", color:"", brand:"", location:"", description:"" });
  const [ldate, setLdate]         = useState("");
  const [newId, setNewId]         = useState("");
  const [userId, setUserId]       = useState("");
  const [preview, setPreview]     = useState(null);
  const [selectedFile, setFile]   = useState(null);
  const [errors, setErrors]       = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess]     = useState(false);

  useEffect(() => {
    generateId().then(r => setNewId(r.data)).catch(() => {});
    setUserId(localStorage.getItem("username") || "");
  }, []);

  const change = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.lostItemName.trim()) e.lostItemName = "Required";
    if (!form.category)            e.category     = "Required";
    if (!form.color)               e.color        = "Required";
    if (!form.location.trim())     e.location     = "Required";
    if (!ldate)                    e.ldate        = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleFile = e => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    let imagePath = "";
    if (selectedFile) {
      try {
        const fd = new FormData();
        fd.append("file", selectedFile);
        const r = await uploadImage(fd);
        imagePath = r.data;
      } catch { /* continue without image */ }
    }
    try {
      await saveLostItem({ lostItemId: newId, ...form, username: userId, lostDate: ldate, status: false, imagePath });
      setSuccess(true);
    } catch { setErrors({ submit: "Failed to submit. Please try again." }); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="ef-page">
      {/* Header */}
      <header className="ef-header">
        <button className="ef-back" onClick={() => navigate("/StudentMenu")}>← Back</button>
        <span className="ef-brand">Clamifiee</span>
        <span className="ef-header-id">ID: {newId}</span>
      </header>

      <div className="ef-body">
        {/* Left panel */}
        <div className="ef-left">
          <div className="ef-left-icon ef-left-icon--lost">🔍</div>
          <h1 className="ef-left-title">Report a Lost Item</h1>
          <p className="ef-left-sub">Fill in the details below. The more specific you are, the better our matching engine can find it.</p>
          <div className="ef-tips">
            <div className="ef-tip"><span>📸</span> Add a photo for faster matching</div>
            <div className="ef-tip"><span>📍</span> Be specific about the location</div>
            <div className="ef-tip"><span>🏷️</span> Include brand and unique marks</div>
          </div>
        </div>

        {/* Form card */}
        <form className="ef-card" onSubmit={handleSubmit} noValidate>
          <h2 className="ef-card-title">Item Details</h2>

          {/* Item name */}
          <div className="ef-field ef-field--full">
            <label className="ef-label">Item Name <span className="ef-req">*</span></label>
            <input className={`ef-input ${errors.lostItemName ? "ef-input--err" : ""}`}
              name="lostItemName" placeholder="e.g. Black Dell Laptop"
              value={form.lostItemName} onChange={change} />
            {errors.lostItemName && <span className="ef-err">{errors.lostItemName}</span>}
          </div>

          {/* Category + Color */}
          <div className="ef-row">
            <div className="ef-field">
              <label className="ef-label">Category <span className="ef-req">*</span></label>
              <select className={`ef-input ${errors.category ? "ef-input--err" : ""}`}
                name="category" value={form.category} onChange={change}>
                <option value="">Select…</option>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              {errors.category && <span className="ef-err">{errors.category}</span>}
            </div>
            <div className="ef-field">
              <label className="ef-label">Color <span className="ef-req">*</span></label>
              <select className={`ef-input ${errors.color ? "ef-input--err" : ""}`}
                name="color" value={form.color} onChange={change}>
                <option value="">Select…</option>
                {COLORS.map(c => <option key={c}>{c}</option>)}
              </select>
              {errors.color && <span className="ef-err">{errors.color}</span>}
            </div>
          </div>

          {/* Brand + Date */}
          <div className="ef-row">
            <div className="ef-field">
              <label className="ef-label">Brand</label>
              <input className="ef-input" name="brand" placeholder="e.g. Apple, Samsung"
                value={form.brand} onChange={change} />
            </div>
            <div className="ef-field">
              <label className="ef-label">Date Lost <span className="ef-req">*</span></label>
              <input type="date" className={`ef-input ${errors.ldate ? "ef-input--err" : ""}`}
                value={ldate} onChange={e => setLdate(e.target.value)}
                max={new Date().toISOString().split("T")[0]} />
              {errors.ldate && <span className="ef-err">{errors.ldate}</span>}
            </div>
          </div>

          {/* Location */}
          <div className="ef-field ef-field--full">
            <label className="ef-label">Last Seen Location <span className="ef-req">*</span></label>
            <input className={`ef-input ${errors.location ? "ef-input--err" : ""}`}
              name="location" placeholder="e.g. Library 2nd floor, near the printer"
              value={form.location} onChange={change} />
            {errors.location && <span className="ef-err">{errors.location}</span>}
          </div>

          {/* Description */}
          <div className="ef-field ef-field--full">
            <label className="ef-label">Description <span className="ef-optional">(optional)</span></label>
            <textarea className="ef-textarea" name="description" rows={3}
              placeholder="Any unique marks, stickers, scratches, contents…"
              value={form.description} onChange={change} />
          </div>

          {/* Image upload */}
          <div className="ef-field ef-field--full">
            <label className="ef-label">Photo <span className="ef-optional">(optional)</span></label>
            <input id="ef-file-lost" type="file" accept="image/*" onChange={handleFile} hidden />
            <label htmlFor="ef-file-lost" className="ef-upload">
              {preview ? (
                <img src={preview} alt="preview" className="ef-upload-preview" />
              ) : (
                <>
                  <span className="ef-upload-icon">📷</span>
                  <span>Click to upload a photo</span>
                  <span className="ef-upload-hint">JPG, PNG up to 10MB</span>
                </>
              )}
            </label>
            {preview && (
              <button type="button" className="ef-remove-img"
                onClick={() => { setPreview(null); setFile(null); }}>
                Remove photo
              </button>
            )}
          </div>

          {errors.submit && <p className="ef-submit-err">{errors.submit}</p>}

          <div className="ef-actions">
            <button type="submit" className="ef-btn-primary" disabled={submitting}>
              {submitting ? <><span className="ef-spinner" /> Submitting…</> : "Submit Report"}
            </button>
            <button type="button" className="ef-btn-secondary"
              onClick={() => navigate("/StudentMenu")} disabled={submitting}>
              Cancel
            </button>
          </div>
        </form>
      </div>

      {/* Success modal */}
      {success && (
        <div className="ef-overlay">
          <div className="ef-success-card">
            <div className="ef-success-icon">✅</div>
            <h3>Report Submitted!</h3>
            <p>Your lost item has been reported. We'll notify you when a match is found.</p>
            <button className="ef-btn-primary" onClick={() => navigate("/StudentMenu")}>
              Go to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
