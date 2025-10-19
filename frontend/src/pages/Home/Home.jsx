// src/components/Pages/Home.jsx
import React, { useState, useEffect, useMemo, useRef } from "react";
import "./Home.css";
import { Link } from "react-router-dom";

const Home = () => {
  const [areas, setAreas] = useState([]);
  const [categories, setCategories] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);
  const sliderRef = useRef(null);
  const dragState = useRef({ isDown: false, startX: 0, scrollLeft: 0 });

  useEffect(() => {
    // Simulate loading delay
    setTimeout(() => {
      // Dummy Areas with online images (Pune)
      setAreas([
        {
          _id: 1,
          name: "Koregaon Park",
          image: "https://images.unsplash.com/photo-1505764706515-aa95265c5abc?q=80&w=1200&auto=format&fit=crop",
          offers: [
            {
              _id: "o1",
              shopName: "Reliance Digital",
              productName: "Smart TV",
              discount: "20% OFF",
              imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop",
              link: "#",
            },
          ],
        },
        {
          _id: 2,
          name: "Kothrud",
          image: "https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?q=80&w=1200&auto=format&fit=crop",
          offers: [],
        },
      ]);

      // Dummy Categories with online images
      setCategories([
        {
          _id: "c1",
          name: "Electronics",
          image: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200&auto=format&fit=crop",
          offers: [
            {
              _id: "o2",
              shopName: "Tech World",
              productName: "Smartphone",
              discount: "15% OFF",
              imageUrl: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?q=80&w=800&auto=format&fit=crop",
              link: "#",
            },
          ],
        },
        {
          _id: "c2",
          name: "Fashion",
          image: "https://images.unsplash.com/photo-1520975916090-3105956dac38?q=80&w=1200&auto=format&fit=crop",
          offers: [],
        },
      ]);

      // Dummy Featured/Top Offers (ensure 5 items for banner)
      setOffers([
        {
          _id: "f1",
          shopName: "Mega Store",
          productName: "LED TV",
          discount: "25% OFF",
          imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop",
          link: "#",
        },
        {
          _id: "f2",
          shopName: "Daily Mart",
          productName: "Groceries",
          discount: "10% OFF",
          imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop",
          link: "#",
        },
        {
          _id: "f3",
          shopName: "Trendy Shop",
          productName: "Jackets",
          discount: "30% OFF",
          imageUrl: "https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=800&auto=format&fit=crop",
          link: "#",
        },
        {
          _id: "f4",
          shopName: "Gadget Hub",
          productName: "Headphones",
          discount: "20% OFF",
          imageUrl: "https://images.unsplash.com/photo-1518444028785-8fce0a366e2e?q=80&w=800&auto=format&fit=crop",
          link: "#",
        },
        {
          _id: "f5",
          shopName: "Fresh Farm",
          productName: "Organic Veggies",
          discount: "12% OFF",
          imageUrl: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=800&auto=format&fit=crop",
          link: "#",
        },
      ]);

      setLoading(false);
    }, 1000); // fake loading delay
  }, []);

  const deals = useMemo(() => offers.slice(0, 5), [offers]);

  // Autoplay slider like Meesho: advance every 3s
  useEffect(() => {
    if (!deals.length) return;
    const id = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % deals.length);
    }, 3000);
    return () => clearInterval(id);
  }, [deals.length]);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    const child = el.querySelectorAll('.deal-item')[activeSlide];
    if (child) child.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
  }, [activeSlide]);

  // Drag handlers for mouse/touch
  const onPointerDown = (clientX) => {
    const el = sliderRef.current;
    if (!el) return;
    dragState.current.isDown = true;
    dragState.current.startX = clientX;
    dragState.current.scrollLeft = el.scrollLeft;
  };

  const onPointerMove = (clientX) => {
    const el = sliderRef.current;
    if (!el || !dragState.current.isDown) return;
    const walk = (clientX - dragState.current.startX) * 1; // speed factor
    el.scrollLeft = dragState.current.scrollLeft - walk;
  };

  const onPointerUp = () => {
    dragState.current.isDown = false;
  };

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <h1>Welcome to LocalShopOffers 🛍️</h1>
        <p>Discover the best offers from local shops in your city!</p>
      </section>

      {/* Deals of the Day Slider */}
      {!loading && offers.length > 0 && (
        <section className="deals-slider">
          <h2>Deals of the Day ✨</h2>
          <div
            className="deals-track"
            ref={sliderRef}
            onMouseDown={(e) => onPointerDown(e.clientX)}
            onMouseMove={(e) => onPointerMove(e.clientX)}
            onMouseLeave={onPointerUp}
            onMouseUp={onPointerUp}
            onTouchStart={(e) => onPointerDown(e.touches[0].clientX)}
            onTouchMove={(e) => onPointerMove(e.touches[0].clientX)}
            onTouchEnd={onPointerUp}
          >
            {deals.map((offer) => (
              <div key={offer._id} className="deal-item">
                {offer.imageUrl && (
                  <img src={offer.imageUrl} alt={offer.productName} loading="lazy" />
                )}
                <div className="deal-meta">
                  <span className="discount-chip">{offer.discount}</span>
                  <p className="top-offer-title">{offer.productName}</p>
                  <p className="top-offer-shop">{offer.shopName}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="slider-controls">
            <button aria-label="Previous" className="slider-arrow" onClick={() => setActiveSlide((activeSlide - 1 + deals.length) % deals.length)}>{"<"}</button>
            <div className="slider-dots">
              {deals.map((_, i) => (
                <button key={i} aria-label={`Go to slide ${i+1}`} className={`dot ${i === activeSlide ? 'active' : ''}`} onClick={() => setActiveSlide(i)} />
              ))}
            </div>
            <button aria-label="Next" className="slider-arrow" onClick={() => setActiveSlide((activeSlide + 1) % deals.length)}>{">"}</button>
          </div>
        </section>
      )}

      {/* Top 5 Offers Banner */}
      {!loading && offers.length > 0 && (
        <section className="top-offers-banner">
          <h2>Top 5 Offers 🔥</h2>
          <div className="top-offers-scroll">
            {offers.slice(0, 5).map((offer) => (
              <a key={offer._id} href={offer.link || "#"} className="top-offer-item">
                {offer.imageUrl && (
                  <img src={offer.imageUrl} alt={offer.productName} />
                )}
                <div className="top-offer-meta">
                  <span className="discount-chip">{offer.discount}</span>
                  <p className="top-offer-title">{offer.productName}</p>
                  <p className="top-offer-shop">{offer.shopName}</p>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Loading */}
      {loading && <p className="loading">Loading data...</p>}

      {/* Area-wise offers */}
      {!loading && (
        <section className="area-offers">
          <h2>Shop Offers By Area</h2>
          <div className="area-list">
            {areas.map((area) => (
              <div key={area._id} className="area-card">
                {area.image && <img src={area.image} alt={area.name} />}
                <h3>{area.name}</h3>
                <div className="offers-list">
                  {area.offers.length > 0 ? (
                    area.offers.map((offer) => (
                      <div key={offer._id} className="offer-card">
                        {offer.imageUrl && (
                          <img src={offer.imageUrl} alt={offer.productName} />
                        )}
                        <p className="shop-name">{offer.shopName}</p>
                        <p className="product-name">{offer.productName}</p>
                        <p className="discount">{offer.discount}</p>
                        {offer.link && (
                          <a href={offer.link} className="view-offer-btn">
                            View Offer
                          </a>
                        )}
                      </div>
                    ))
                  ) : (
                    <p>No offers available</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Category-wise offers */}
      {!loading && (
        <section className="category-grid">
          <h2>Shop by Category</h2>
          <div className="category-cards">
            {categories.map((cat) => (
              <Link key={cat._id} to={`/categories?c=${encodeURIComponent(cat.name.toLowerCase())}`} className="category-card-large">
                {cat.image && <img src={cat.image} alt={cat.name} />}
                <div className="category-meta">
                  <h3>{cat.name}</h3>
                  <span className="browse-chip">Browse</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Offers */}
      {!loading && offers.length > 0 && (
        <section className="featured-offers">
          <h2>Featured Offers ✨</h2>
          <div className="offers-list">
            {offers.map((offer) => (
              <div key={offer._id} className="offer-card">
                {offer.imageUrl && (
                  <img src={offer.imageUrl} alt={offer.productName} />
                )}
                <p className="shop-name">{offer.shopName}</p>
                <p className="product-name">{offer.productName}</p>
                <p className="discount">{offer.discount}</p>
                {offer.link && (
                  <a href={offer.link} className="view-offer-btn">
                    View Offer
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
