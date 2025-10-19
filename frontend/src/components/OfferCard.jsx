import React from "react";
import { Link } from "react-router-dom";
import { getShopById } from "../data/mockData.js";
import { useBookmarks } from "../context/BookmarkContext.jsx";

const OfferCard = ({ offer }) => {
  const shop = getShopById(offer.shopId);
  const { isBookmarked, toggleBookmark } = useBookmarks();

  const share = async () => {
    const url = window.location.origin + "/shop/" + shop?.id;
    const text = `${offer.title} - ${offer.discountPct}% at ${shop?.name}`;
    if (navigator.share) {
      try { await navigator.share({ title: offer.title, text, url }); } catch {}
    } else {
      await navigator.clipboard.writeText(`${text} \n${url}`);
      alert("Offer link copied to clipboard");
    }
  };
  return (
    <div className="offer-card">
      {offer.image && <img src={offer.image} alt={offer.title} loading="lazy" />}
      <p className="shop-name">{shop?.name}</p>
      <p className="product-name">{offer.title}</p>
      <p className="discount">{offer.discountPct}% OFF</p>
      <p style={{ margin: 0, color: "#666" }}>Till {offer.validTill}</p>
      <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 8 }}>
        <Link to={`/shop/${shop?.id}`} className="view-offer-btn">View Shop</Link>
        <button onClick={() => toggleBookmark(offer.id)} className="view-offer-btn" style={{ background: isBookmarked(offer.id) ? "#f59e0b" : "#64748b" }}>
          {isBookmarked(offer.id) ? "Bookmarked" : "Bookmark"}
        </button>
        <button onClick={share} className="view-offer-btn" style={{ background: "#10b981" }}>Share</button>
      </div>
    </div>
  );
};

export default OfferCard;


