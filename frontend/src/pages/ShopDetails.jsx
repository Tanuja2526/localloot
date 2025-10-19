import React from "react";
import { useParams } from "react-router-dom";
import { getShopById, offers } from "../data/mockData.js";
import OfferCard from "../components/OfferCard.jsx";

const ShopDetails = () => {
  const { shopId } = useParams();
  const shop = getShopById(shopId);
  const shopOffers = offers.filter(o => o.shopId === shopId);
  return (
    <div style={{ padding: "16px" }}>
      <h2>{shop?.name || "Shop"}</h2>
      {shop && (
        <div style={{ display: "grid", gap: 6 }}>
          <img src={shop.logo} alt={shop.name} style={{ width: 120, height: 120, objectFit: "cover", borderRadius: 8 }} />
          <p>{shop.address}</p>
          <p>Contact: {shop.phone}</p>
        </div>
      )}
      <h3 style={{ marginTop: 20 }}>Offers</h3>
      <div className="featured-offers">
        <div className="offers-list">
          {shopOffers.map((o) => (
            <OfferCard key={o.id} offer={o} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ShopDetails;