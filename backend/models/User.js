import { query } from '../config/database.js';
import bcrypt from 'bcryptjs';

export class User {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.email = data.email;
    this.password_hash = data.password_hash;
    this.role = data.role;
    this.phone = data.phone;
    this.is_active = data.is_active;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  // Create a new user
  static async create(userData) {
    const { name, email, password, role = 'user', phone } = userData;
    
    // Hash password
    const saltRounds = 12;
    const password_hash = await bcrypt.hash(password, saltRounds);
    
    const text = `
      INSERT INTO users (name, email, password_hash, role, phone)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    
    const values = [name, email, password_hash, role, phone];
    const result = await query(text, values);
    return new User(result.rows[0]);
  }

  // Find user by email
  static async findByEmail(email) {
    const text = 'SELECT * FROM users WHERE email = $1';
    const result = await query(text, [email]);
    return result.rows.length > 0 ? new User(result.rows[0]) : null;
  }

  // Find user by ID
  static async findById(id) {
    const text = 'SELECT * FROM users WHERE id = $1';
    const result = await query(text, [id]);
    return result.rows.length > 0 ? new User(result.rows[0]) : null;
  }

  // Verify password
  async verifyPassword(password) {
    return await bcrypt.compare(password, this.password_hash);
  }

  // Update user
  async update(updateData) {
    const allowedFields = ['name', 'email', 'phone'];
    const updates = [];
    const values = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(updateData)) {
      if (allowedFields.includes(key) && value !== undefined) {
        updates.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    }

    if (updates.length === 0) {
      throw new Error('No valid fields to update');
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(this.id);

    const text = `
      UPDATE users 
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await query(text, values);
    return new User(result.rows[0]);
  }

  // Change password
  async changePassword(newPassword) {
    const saltRounds = 12;
    const password_hash = await bcrypt.hash(newPassword, saltRounds);
    
    const text = `
      UPDATE users 
      SET password_hash = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    
    const result = await query(text, [password_hash, this.id]);
    return new User(result.rows[0]);
  }

  // Deactivate user
  async deactivate() {
    const text = `
      UPDATE users 
      SET is_active = false, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await query(text, [this.id]);
    return new User(result.rows[0]);
  }

  // Get user's shops (for owners)
  async getShops() {
    const text = 'SELECT * FROM shops WHERE owner_id = $1 ORDER BY created_at DESC';
    const result = await query(text, [this.id]);
    return result.rows;
  }

  // Get user's bookmarks
  async getBookmarks() {
    const text = `
      SELECT o.*, s.name as shop_name, c.name as category_name
      FROM user_bookmarks ub
      JOIN offers o ON ub.offer_id = o.id
      JOIN shops s ON o.shop_id = s.id
      JOIN categories c ON o.category_id = c.id
      WHERE ub.user_id = $1
      ORDER BY ub.created_at DESC
    `;
    const result = await query(text, [this.id]);
    return result.rows;
  }

  // Add bookmark
  async addBookmark(offerId) {
    const text = `
      INSERT INTO user_bookmarks (user_id, offer_id)
      VALUES ($1, $2)
      ON CONFLICT (user_id, offer_id) DO NOTHING
      RETURNING *
    `;
    
    const result = await query(text, [this.id, offerId]);
    return result.rows[0];
  }

  // Remove bookmark
  async removeBookmark(offerId) {
    const text = 'DELETE FROM user_bookmarks WHERE user_id = $1 AND offer_id = $2';
    const result = await query(text, [this.id, offerId]);
    return result.rowCount > 0;
  }

  // Get public profile (without sensitive data)
  getPublicProfile() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      role: this.role,
      phone: this.phone,
      created_at: this.created_at
    };
  }
}

