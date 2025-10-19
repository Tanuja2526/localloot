import React, { useState } from "react";
import "./Supplier.css";
import "../styles/forms.css";

const Supplier = () => {
  const [name, setName] = useState("");
  const [shop, setShop] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div style={{ padding: "16px" }}>
      <div className="supplier-hero">
        <h2 className="page-title">Grow your shop with LocalShopOffers</h2>
        <p className="muted">Reach nearby customers, showcase offers, and track performance.</p>
      </div>
      <div className="supplier-grid">
        <div className="card">
          <h3>Apply to become a supplier</h3>
          {submitted ? (
            <p>Thanks! Our team will contact you shortly.</p>
          ) : (
            <form onSubmit={onSubmit} className="form-grid">
              <label>
                Your Name
                <input value={name} onChange={(e) => setName(e.target.value)} required />
              </label>
              <label>
                Shop Name
                <input value={shop} onChange={(e) => setShop(e.target.value)} required />
              </label>
              <label>
                Phone
                <input value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </label>
              <label>
                City
                <input value={city} onChange={(e) => setCity(e.target.value)} required />
              </label>
              <button type="submit" className="btn-primary">Request Callback</button>
            </form>
          )}
        </div>
        <div className="supplier-perks">
          <div className="perk">
            <strong>Fast Onboarding</strong>
            <p className="muted">Get your shop listed in under 24 hours.</p>
          </div>
          <div className="perk">
            <strong>Performance Analytics</strong>
            <p className="muted">See views, clicks and conversions in your dashboard.</p>
          </div>
          <div className="perk">
            <strong>Targeted Audience</strong>
            <p className="muted">Reach users nearby and in your category.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Supplier;


