import React, { useState } from "react";
import "./Contact.css";
import "../styles/forms.css";

const Contact = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div style={{ padding: "16px" }}>
      <div className="contact-hero">
        <h2>Contact Us</h2>
        <p>We’d love to hear from you. Our team responds within 24 hours.</p>
      </div>
      <div className="contact-grid">
        <div className="contact-card">
          {submitted ? (
            <p>Thanks for reaching out! We’ll get back to you soon.</p>
          ) : (
            <form onSubmit={onSubmit} className="form-grid">
              <label>
                Your Name
                <input value={name} onChange={(e) => setName(e.target.value)} required />
              </label>
              <label>
                Email
                <input value={email} onChange={(e) => setEmail(e.target.value)} required />
              </label>
              <label>
                Message
                <textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} required />
              </label>
              <button type="submit" className="btn-primary">Send</button>
            </form>
          )}
        </div>
        <div className="contact-card contact-info">
          <div>
            <strong>Email</strong>
            <div><a href="mailto:support@localshopoffers.com">support@localshopoffers.com</a></div>
          </div>
          <div>
            <strong>Phone</strong>
            <div><a href="tel:+911234567890">+91 12345 67890</a></div>
          </div>
          <div>
            <strong>Address</strong>
            <div>Pune, Maharashtra, India</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;

