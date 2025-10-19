import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { areas, categories, offers, shops } from "../data/mockData.js";
import OfferCard from "../components/OfferCard.jsx";

const Search = () => {
  const [searchParams] = useSearchParams();
  const [q, setQ] = useState("");
  useEffect(() => {
    const qp = searchParams.get("q") || "";
    setQ(qp);
  }, [searchParams]);
  const [area, setArea] = useState("");
  const [cat, setCat] = useState("");

  const results = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return offers.filter((o) => {
      if (cat && o.categoryId !== cat) return false;
      if (area) {
        const shop = shops.find((s) => s.id === o.shopId);
        if (!shop || shop.areaId !== area) return false;
      }
      if (!ql) return true;
      const shop = shops.find((s) => s.id === o.shopId);
      const catObj = categories.find((c) => c.id === o.categoryId);
      const hay = `${o.title} ${o.description} ${shop?.name ?? ""} ${catObj?.name ?? ""}`.toLowerCase();
      return hay.includes(ql);
    });
  }, [q, area, cat]);

  return (
    <div style={{ padding: "16px" }}>
      <h2>Search Offers</h2>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <input placeholder="Search by shop, offer, category..." value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1, minWidth: 220, padding: 8 }} />
        <select value={area} onChange={(e) => setArea(e.target.value)}>
          <option value="">All Areas</option>
          {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="featured-offers">
        <div className="offers-list">
          {results.map((o) => <OfferCard key={o.id} offer={o} />)}
        </div>
      </div>
    </div>
  );
};

export default Search;


