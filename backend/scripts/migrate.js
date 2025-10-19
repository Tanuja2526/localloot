import { query } from '../config/database.js';
import dotenv from 'dotenv';

dotenv.config();

const createTables = async () => {
  try {
    console.log('🔄 Starting database migration...');

    // Ensure required extensions are available for UUID generation
    await query(`CREATE EXTENSION IF NOT EXISTS pgcrypto;`);

    // Create users table
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'owner', 'admin')),
        phone VARCHAR(20),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create areas table
    await query(`
      CREATE TABLE IF NOT EXISTS areas (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create categories table
    await query(`
      CREATE TABLE IF NOT EXISTS categories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL UNIQUE,
        image_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create shops table
    await query(`
      CREATE TABLE IF NOT EXISTS shops (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(200) NOT NULL,
        area_id UUID REFERENCES areas(id) ON DELETE SET NULL,
        owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
        logo_url TEXT,
        address TEXT NOT NULL,
        phone VARCHAR(20),
        description TEXT,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create offers table
    await query(`
      CREATE TABLE IF NOT EXISTS offers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        shop_id UUID REFERENCES shops(id) ON DELETE CASCADE,
        category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
        title VARCHAR(200) NOT NULL,
        description TEXT,
        discount_percentage DECIMAL(5,2) NOT NULL,
        valid_till DATE NOT NULL,
        image_url TEXT,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create user bookmarks table
    await query(`
      CREATE TABLE IF NOT EXISTS user_bookmarks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        offer_id UUID REFERENCES offers(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, offer_id)
      );
    `);

    // Create indexes for better performance
    await query(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);`);
    await query(`CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);`);
    await query(`CREATE INDEX IF NOT EXISTS idx_shops_area_id ON shops(area_id);`);
    await query(`CREATE INDEX IF NOT EXISTS idx_shops_owner_id ON shops(owner_id);`);
    await query(`CREATE INDEX IF NOT EXISTS idx_offers_shop_id ON offers(shop_id);`);
    await query(`CREATE INDEX IF NOT EXISTS idx_offers_category_id ON offers(category_id);`);
    await query(`CREATE INDEX IF NOT EXISTS idx_offers_valid_till ON offers(valid_till);`);
    await query(`CREATE INDEX IF NOT EXISTS idx_user_bookmarks_user_id ON user_bookmarks(user_id);`);

    console.log('✅ Database tables created successfully');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
};

const seedData = async () => {
  try {
    console.log('🌱 Seeding initial data...');

    // Check if data already exists
    const areasCount = await query('SELECT COUNT(*) FROM areas');
    if (areasCount.rows[0].count > 0) {
      console.log('📊 Data already exists, skipping seed');
      return;
    }

    // Insert areas
    const areas = [
      { name: 'Koregaon Park' },
      { name: 'Kothrud' },
      { name: 'Hinjewadi' },
      { name: 'Camp' }
    ];

    for (const area of areas) {
      await query('INSERT INTO areas (name) VALUES ($1)', [area.name]);
    }

    // Insert categories
    const categories = [
      { 
        name: 'Electronics', 
        image_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop' 
      },
      { 
        name: 'Fashion', 
        image_url: 'https://images.unsplash.com/photo-1520975916090-3105956dac38?q=80&w=800&auto=format&fit=crop' 
      },
      { 
        name: 'Groceries', 
        image_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop' 
      },
      { 
        name: 'Beauty & Health', 
        image_url: 'https://images.unsplash.com/photo-1505575972945-2804b38d2d90?q=80&w=800&auto=format&fit=crop' 
      },
      { 
        name: 'Home & Kitchen', 
        image_url: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=800&auto=format&fit=crop' 
      }
    ];

    for (const category of categories) {
      await query('INSERT INTO categories (name, image_url) VALUES ($1, $2)', 
        [category.name, category.image_url]);
    }

    // Create a default admin user
    const bcrypt = await import('bcryptjs');
    const adminPassword = await bcrypt.default.hash('admin123', 12);
    
    await query(`
      INSERT INTO users (name, email, password_hash, role) 
      VALUES ($1, $2, $3, $4)
    `, ['Admin User', 'admin@localloot.com', adminPassword, 'admin']);

    console.log('✅ Initial data seeded successfully');
    console.log('👤 Default admin user created: admin@localloot.com / admin123');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  }
};

const runMigration = async () => {
  try {
    await createTables();
    await seedData();
    console.log('🎉 Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('💥 Migration failed:', error);
    process.exit(1);
  }
};

runMigration();

