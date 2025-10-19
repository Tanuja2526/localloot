import React, { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { areas, getOffersByArea } from "../data/mockData.js";
import OfferCard from "../components/OfferCard.jsx";

const AreaOffers = () => {
  const { areaId } = useParams();
  const [selected, setSelected] = useState(areaId || "");
  const list = useMemo(() => getOffersByArea(selected), [selected]);
  return (
    <div style={{ padding: "16px" }}>
      <h2>Offers by Area</h2>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <button onClick={() => setSelected("")} style={{ padding: 8, borderRadius: 6 }}>All</button>
        {areas.map((a) => (
          <button key={a.id} onClick={() => setSelected(a.id)} style={{ padding: 8, borderRadius: 6 }}>{a.name}</button>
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

export default AreaOffers;