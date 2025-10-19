import React from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { getTopOffers } from "../../data/mockData.js";
import OfferCard from "../../components/OfferCard.jsx";

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const saved = getTopOffers(4);
  return (
    <div style={{ padding: "16px" }}>
      <h2>User Dashboard</h2>
      <p>Welcome, {user?.name}</p>
      <button onClick={logout}>Logout</button>

      <h3 style={{ marginTop: 24 }}>Suggested Offers</h3>
      <div className="featured-offers">
        <div className="offers-list">
          {saved.map((o) => (
            <OfferCard key={o.id} offer={o} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;


