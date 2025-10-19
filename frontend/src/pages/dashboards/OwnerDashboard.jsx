import React, { useMemo } from "react";
import { offers, shops } from "../../data/mockData.js";
import { useAuth } from "../../context/AuthContext.jsx";

const OwnerDashboard = () => {
  const { user, logout } = useAuth();
  const myShop = shops[0];
  const myOffers = useMemo(() => offers.filter(o => o.shopId === myShop.id), []);

  return (
    <div style={{ padding: "16px" }}>
      <h2>Shop Owner Dashboard</h2>
      <p>Welcome, {user?.name}</p>
      <button onClick={logout}>Logout</button>

      <div style={{ marginTop: 16 }}>
        <h3>{myShop.name}</h3>
        <p>{myShop.address}</p>
        <p>Contact: {myShop.phone}</p>
      </div>

      <h3 style={{ marginTop: 24 }}>Your Offers</h3>
      <ul>
        {myOffers.map((o) => (
          <li key={o.id}>{o.title} - {o.discountPct}% till {o.validTill}</li>
        ))}
      </ul>
    </div>
  );
};

export default OwnerDashboard;


