import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { categories } from "../../data/mockData.js";
import "./Header.css";

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [offerDropdown, setOfferDropdown] = useState(false);

  // Use real categories for dropdown
  const offerCategories = categories;

  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchText, setSearchText] = useState("");

  const goSearch = () => {
    const q = searchText.trim();
    if (!q) return navigate("/search");
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="header">
      {/* Top Bar */}
      <div className="top-bar">
        <div className="logo">
          <Link to="/">LocalShopOffers</Link>
        </div>

        {/* Search + Offer dropdown grouped */}
        <div className="search-offer-container">
          <div className="search-bar">
            <input type="text" placeholder="Search shops, products, offers..." value={searchText} onChange={(e) => setSearchText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && goSearch()} />
            <button onClick={goSearch}>🔍</button>
          </div>

          <div
            className="offer-selection"
            onMouseEnter={() => setOfferDropdown(true)}
            onMouseLeave={() => setOfferDropdown(false)}
          >
            <button className="offer-btn">Categories ▼</button>
            {offerDropdown && (
              <div className="offer-dropdown">
                {offerCategories.map((cat, index) => (
                  <Link
                    key={index}
                    to={`/categories?c=${encodeURIComponent(cat.id)}`}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="top-right">
          <Link to="/supplier" className="btn">Become a Supplier</Link>
          <div
            className="profile"
            onMouseEnter={() => setProfileOpen(true)}
            onMouseLeave={() => setProfileOpen(false)}
          >
            <span className="profile-text">{user ? user.name : "Account"}</span> 👤
            {profileOpen && (
              <div className="profile-dropdown">
                {user ? (
                  <>
                    <Link to={user.role === 'admin' ? '/admin' : user.role === 'owner' ? '/owner' : '/user'}>Dashboard</Link>
                  </>
                ) : (
                  <>
                    <Link to="/signup" className="dropdown-btn">Sign Up</Link>
                    <Link to="/login">Login</Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Hamburger for mobile */}
        <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          ☰
        </div>
      </div>

      {/* Navigation Bar */}
      <nav className={`nav-bar ${menuOpen ? "open" : ""}`}>
        <ul>
          <li><Link to="/">Home</Link></li>
          <li><Link to="/categories">Categories</Link></li>
          <li><Link to="/offers">Offers by Area</Link></li>
          <li><Link to="/search">Search</Link></li>
          <li><Link to="/contact">Contact</Link></li>
        </ul>
      </nav>
    </header>
  );
};

export default Header;
