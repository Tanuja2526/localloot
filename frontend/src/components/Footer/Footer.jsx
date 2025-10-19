// src/components/Footer/Footer.jsx
import React from "react";
import "./Footer.css";

const Footer = () => {
  return (
    <footer className="footer">
      {/* About */}
      <div className="footer-section about">
        <h3>LocalShopOffers</h3>
        <p>
          Your one-stop platform to explore the best offers from local shops in your city.
        </p>
      </div>

      {/* Quick Links */}
      <div className="footer-section links">
        <h4>Quick Links</h4>
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/categories">Categories</a></li>
          <li><a href="/offers">Offers</a></li>
          <li><a href="/search">Search</a></li>
          <li><a href="/supplier">Become a Supplier</a></li>
          <li><a href="/contact">Contact</a></li>
        </ul>
      </div>

      {/* Contact */}
      <div className="footer-section contact">
        <h4>Contact Us</h4>
        <p>Email: support@localshopoffers.com</p>
        <p>Phone: +91 12345 67890</p>
        <div className="social-icons">
          <a href="#">📘</a>
          <a href="#">🐦</a>
          <a href="#">📸</a>
        </div>
      </div>

      <div className="footer-bottom">
        &copy; {new Date().getFullYear()} LocalShopOffers · Made with ❤ for local shops.
      </div>
    </footer>
  );
};

export default Footer;
