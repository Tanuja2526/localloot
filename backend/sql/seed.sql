-- Seed data for LocalLoot

-- Areas
INSERT INTO areas (name) VALUES 
 ('Koregaon Park') ON CONFLICT DO NOTHING,
 ('Kothrud') ON CONFLICT DO NOTHING,
 ('Hinjewadi') ON CONFLICT DO NOTHING,
 ('Camp') ON CONFLICT DO NOTHING;

-- Categories
INSERT INTO categories (name, image_url) VALUES
 ('Electronics','https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop') ON CONFLICT DO NOTHING,
 ('Fashion','https://images.unsplash.com/photo-1520975916090-3105956dac38?q=80&w=800&auto=format&fit=crop') ON CONFLICT DO NOTHING,
 ('Groceries','https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop') ON CONFLICT DO NOTHING,
 ('Beauty & Health','https://images.unsplash.com/photo-1505575972945-2804b38d2d90?q=80&w=800&auto=format&fit=crop') ON CONFLICT DO NOTHING,
 ('Home & Kitchen','https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=800&auto=format&fit=crop') ON CONFLICT DO NOTHING;

-- Admin user (password: admin123)
-- Generate hash externally or let migration do it; here we assume migration handles admin creation.

