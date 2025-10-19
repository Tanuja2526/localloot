import React from "react";
import { offers, shops, categories } from "../../data/mockData.js";
import { useAuth } from "../../context/AuthContext.jsx";

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const pending = offers.slice(0, 3);

  return (
    <div style={{ padding: "16px" }}>
      <h2>Admin Dashboard</h2>
      <p>Welcome, {user?.name}</p>
      <button onClick={logout}>Logout</button>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))", gap: 12, marginTop: 16 }}>
        <div style={{ padding: 12, background: "#fff", border: "1px solid #eee", borderRadius: 8 }}>
          <h4>Total Shops</h4>
          <strong>{shops.length}</strong>
        </div>
        <div style={{ padding: 12, background: "#fff", border: "1px solid #eee", borderRadius: 8 }}>
          <h4>Total Categories</h4>
          <strong>{categories.length}</strong>
        </div>
        <div style={{ padding: 12, background: "#fff", border: "1px solid #eee", borderRadius: 8 }}>
          <h4>Total Offers</h4>
          <strong>{offers.length}</strong>
        </div>
      </div>

      <h3 style={{ marginTop: 24 }}>Pending Approvals</h3>
      <ul>
        {pending.map((o) => (
          <li key={o.id}>{o.title} - {o.discountPct}%</li>
        ))}
      </ul>
    </div>
  );
};

export default AdminDashboard;


