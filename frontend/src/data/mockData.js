// Centralized mock data for areas, categories, shops, and offers

export const categories = [
  { id: "cat-electronics", name: "Electronics", image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop" },
  { id: "cat-fashion", name: "Fashion", image: "https://images.unsplash.com/photo-1520975916090-3105956dac38?q=80&w=800&auto=format&fit=crop" },
  { id: "cat-grocery", name: "Groceries", image: "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop" },
  { id: "cat-beauty", name: "Beauty & Health", image: "https://images.unsplash.com/photo-1505575972945-2804b38d2d90?q=80&w=800&auto=format&fit=crop" },
  { id: "cat-home", name: "Home & Kitchen", image: "https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=800&auto=format&fit=crop" }
];

export const areas = [
  { id: "koregaon-park", name: "Koregaon Park" },
  { id: "kothrud", name: "Kothrud" },
  { id: "hinjewadi", name: "Hinjewadi" },
  { id: "camp", name: "Camp" }
];

export const shops = [
  { id: "shop-reliance-digital-pune", name: "Reliance Digital", areaId: "koregaon-park", logo: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=300&auto=format&fit=crop", address: "North Main Rd, Koregaon Park, Pune", phone: "+91 20 0000 0001" },
  { id: "shop-chitale-bandhu", name: "Chitale Bandhu Mithaiwale", areaId: "kothrud", logo: "https://images.unsplash.com/photo-1570197788417-0e82375c9371?q=80&w=300&auto=format&fit=crop", address: "Paud Rd, Kothrud, Pune", phone: "+91 20 0000 0002" },
  { id: "shop-dorabjees", name: "Dorabjee's", areaId: "camp", logo: "https://images.unsplash.com/photo-1586201375761-83865001e31b?q=80&w=300&auto=format&fit=crop", address: "Moledina Rd, Camp, Pune", phone: "+91 20 0000 0003" },
  { id: "shop-pn-gadgil", name: "P N Gadgil Jewellers", areaId: "hinjewadi", logo: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=300&auto=format&fit=crop", address: "Hinjewadi Rajiv Gandhi Infotech Park, Pune", phone: "+91 20 0000 0004" }
];

export const offers = [
  { id: "off-1", shopId: "shop-reliance-digital-pune", categoryId: "cat-electronics", title: "LED TV 43\"", description: "Smart 4K UHD TV", discountPct: 25, validTill: "2025-12-31", image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop" },
  { id: "off-2", shopId: "shop-dorabjees", categoryId: "cat-grocery", title: "Weekly Essentials", description: "10% off on groceries", discountPct: 10, validTill: "2025-10-31", image: "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop" },
  { id: "off-3", shopId: "shop-chitale-bandhu", categoryId: "cat-grocery", title: "Festive Sweets", description: "Flat 12% off", discountPct: 12, validTill: "2025-11-30", image: "https://images.unsplash.com/photo-1546554137-f86b9593a222?q=80&w=800&auto=format&fit=crop" },
  { id: "off-4", shopId: "shop-reliance-digital-pune", categoryId: "cat-electronics", title: "Pro Headphones", description: "Noise cancelling", discountPct: 20, validTill: "2025-10-30", image: "https://images.unsplash.com/photo-1518444028785-8fce0a366e2e?q=80&w=800&auto=format&fit=crop" },
  { id: "off-5", shopId: "shop-pn-gadgil", categoryId: "cat-beauty", title: "Silver Accessories", description: "Save 15%", discountPct: 15, validTill: "2025-12-15", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop" },
  { id: "off-6", shopId: "shop-reliance-digital-pune", categoryId: "cat-electronics", title: "Smartphone Deals", description: "Up to 22% off", discountPct: 22, validTill: "2025-12-01", image: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?q=80&w=800&auto=format&fit=crop" }
];

export function getShopById(id) {
  return shops.find((s) => s.id === id);
}

export function getOffersByArea(areaId) {
  if (!areaId) return offers;
  const shopIds = shops.filter((s) => s.areaId === areaId).map((s) => s.id);
  return offers.filter((o) => shopIds.includes(o.shopId));
}

export function getOffersByCategory(categoryId) {
  if (!categoryId) return offers;
  return offers.filter((o) => o.categoryId === categoryId);
}

export function getTopOffers(limit = 5) {
  return [...offers].sort((a, b) => b.discountPct - a.discountPct).slice(0, limit);
}


