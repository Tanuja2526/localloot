import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { categories, getOffersByCategory } from "../data/mockData.js";
import OfferCard from "../components/OfferCard.jsx";

const Category = () => {
  const [searchParams] = useSearchParams();
  const [selected, setSelected] = useState("");
  useEffect(() => {
    const c = searchParams.get("c") || "";
    setSelected(c);
  }, [searchParams]);
  const list = useMemo(() => getOffersByCategory(selected), [selected]);
  return (
    <div style={{ padding: "16px" }}>
      <h2>Categories</h2>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <button onClick={() => setSelected("")} style={{ padding: 8, borderRadius: 6 }}>All</button>
        {categories.map((c) => (
          <button key={c.id} onClick={() => setSelected(c.id)} style={{ padding: 8, borderRadius: 6 }}>{c.name}</button>
        ))}
      </div>
      <div className="featured-offers">
        <div className="offers-list">
          {list.map((o) => (
            <OfferCard key={o.id} offer={o} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Category;