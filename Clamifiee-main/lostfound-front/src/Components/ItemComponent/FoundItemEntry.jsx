import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { generateId, saveFoundItem } from "../../Services/FoundItemService";
import { uploadImage } from "../../Services/LostItemService";
import "./EntryForm.css";

const CATEGORIES = ["Electronics","Bags","Accessories","Stationery","Documents","Clothing","Keys","Wallet","Other"];
const COLORS     = ["Black","White","Grey","Red","Blue","Green","Yellow","Brown","Pink","Orange","Purple","Multi"];

export default function FoundItemEntry() {
  const navigate = useNavigate();
  const [form, setForm]           = useState({ foundItemName:"", category:"", color:"", brand:"", location:"", description:"" });
  const [fdate, setFdate]         = useState("");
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
    if (!form.foundItemName.trim()) e.foundItemName = "Required";
    if (!form.category)             e.category      = "Required";
    if (!form.color)                e.color         = "Required";
    if (!form.location.trim())      e.location      = "Required";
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
      await saveFoundItem({ foundItemId: newId, ...form, username: userId, foundDate: fdate, status: false, imagePath });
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
          <div className="ef-left-icon ef-left-icon--found">📦</div>
          <h1 className="ef-left-title">Report a Found Item</h1>
          <p className="ef-left-sub">Help reunite someone with their belongings. Fill in what you found and where.</p>
          <div className="ef-tips">
            <div className="ef-tip"><span>📸</span> A clear photo helps owners identify it</div>
            <div className="ef-tip"><span>📍</span> Exact location speeds up matching</div>
            <div className="ef-tip"><span>🔒</span> Item stays safe until claimed & verified</div>
          </div>
        </div>

        {/* Form card */}
        <form className="ef-card" onSubmit={handleSubmit} noValidate>
          <h2 className="ef-card-title">Item Details</h2>

          {/* Item name */}
          <div className="ef-field ef-field--full">
            <label className="ef-label">Item Name <span className="ef-req">*</span></label>
            <input className={`ef-input ${errors.foundItemName ? "ef-input--err" : ""}`}
              name="foundItemName" placeholder="e.g. Blue Water Bottle"
              value={form.foundItemName} onChange={change} />
            {errors.foundItemName && <span className="ef-err">{errors.foundItemName}</span>}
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
              <input className="ef-input" name="brand" placeholder="e.g. Nike, Sony"
                value={form.brand} onChange={change} />
            </div>
            <div className="ef-field">
              <label className="ef-label">Date Found</label>
              <input type="date" className="ef-input"
                value={fdate} onChange={e => setFdate(e.target.value)}
                max={new Date().toISOString().split("T")[0]} />
            </div>
          </div>

          {/* Location */}
          <div className="ef-field ef-field--full">
            <label className="ef-label">Where Found <span className="ef-req">*</span></label>
            <input className={`ef-input ${errors.location ? "ef-input--err" : ""}`}
              name="location" placeholder="e.g. Canteen table 4, near the entrance"
              value={form.location} onChange={change} />
            {errors.location && <span className="ef-err">{errors.location}</span>}
          </div>

          {/* Description */}
          <div className="ef-field ef-field--full">
            <label className="ef-label">Description <span className="ef-optional">(optional)</span></label>
            <textarea className="ef-textarea" name="description" rows={3}
              placeholder="Any visible marks, contents, condition of the item…"
              value={form.description} onChange={change} />
          </div>

          {/* Image upload */}
          <div className="ef-field ef-field--full">
            <label className="ef-label">Photo <span className="ef-optional">(optional)</span></label>
            <input id="ef-file-found" type="file" accept="image/*" onChange={handleFile} hidden />
            <label htmlFor="ef-file-found" className="ef-upload">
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
            <button type="submit" className="ef-btn-primary ef-btn-primary--found" disabled={submitting}>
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
            <div className="ef-success-icon">🎉</div>
            <h3>Thank You!</h3>
            <p>Your found item has been reported. The owner will be notified if a match is found.</p>
            <button className="ef-btn-primary ef-btn-primary--found"
              onClick={() => navigate("/StudentMenu")}>
              Go to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
