import express from 'express';
import { body, validationResult, query as queryValidator } from 'express-validator';
import { query } from '../config/database.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/users
// @desc    Get all users (Admin only)
// @access  Private (Admin)
router.get('/',
  authenticateToken,
  requireRole(['admin']),
  [
    queryValidator('role').optional().isIn(['user', 'owner', 'admin']).withMessage('Invalid role'),
    queryValidator('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    queryValidator('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { role, page = 1, limit = 20 } = req.query;
      const offset = (page - 1) * limit;

      let whereClause = '';
      const queryParams = [];
      let paramCount = 1;

      if (role) {
        whereClause = `WHERE role = $${paramCount}`;
        queryParams.push(role);
        paramCount++;
      }

      const countQuery = `SELECT COUNT(*) as total FROM users ${whereClause}`;
      const dataQuery = `
        SELECT 
          id, name, email, role, phone, is_active, created_at, updated_at
        FROM users 
        ${whereClause}
        ORDER BY created_at DESC
        LIMIT $${paramCount} OFFSET $${paramCount + 1}
      `;

      queryParams.push(limit, offset);

      const [countResult, dataResult] = await Promise.all([
        query(countQuery, queryParams.slice(0, -2)),
        query(dataQuery, queryParams)
      ]);

      const total = parseInt(countResult.rows[0].total);
      const totalPages = Math.ceil(total / limit);

      res.json({
        success: true,
        data: {
          users: dataResult.rows,
          pagination: {
            currentPage: parseInt(page),
            totalPages,
            totalItems: total,
            itemsPerPage: parseInt(limit),
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
          }
        }
      });
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch users'
      });
    }
  }
);

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private (Admin or self)
router.get('/:id',
  authenticateToken,
  async (req, res) => {
    try {
      const { id } = req.params;

      // Users can only view their own profile unless they're admin
      if (req.user.role !== 'admin' && req.user.id !== id) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      const userQuery = `
        SELECT 
          id, name, email, role, phone, is_active, created_at, updated_at
        FROM users 
        WHERE id = $1
      `;

      const result = await query(userQuery, [id]);

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        data: {
          user: result.rows[0]
        }
      });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch user'
      });
    }
  }
);

// @route   PUT /api/users/:id
// @desc    Update user
// @access  Private (Admin or self)
router.put('/:id',
  authenticateToken,
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
    body('phone').optional().isMobilePhone().withMessage('Valid phone number required'),
    body('role').optional().isIn(['user', 'owner', 'admin']).withMessage('Invalid role'),
    body('is_active').optional().isBoolean().withMessage('is_active must be boolean')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { id } = req.params;
      const { name, phone, role, is_active } = req.body;

      // Users can only update their own profile unless they're admin
      if (req.user.role !== 'admin' && req.user.id !== id) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      // Only admin can change role and is_active
      const updateData = {};
      if (name !== undefined) updateData.name = name;
      if (phone !== undefined) updateData.phone = phone;
      
      if (req.user.role === 'admin') {
        if (role !== undefined) updateData.role = role;
        if (is_active !== undefined) updateData.is_active = is_active;
      }

      if (Object.keys(updateData).length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No valid fields to update'
        });
      }

      const updateFields = Object.keys(updateData).map((key, index) => 
        `${key} = $${index + 1}`
      ).join(', ');

      const updateQuery = `
        UPDATE users 
        SET ${updateFields}, updated_at = CURRENT_TIMESTAMP
        WHERE id = $${Object.keys(updateData).length + 1}
        RETURNING id, name, email, role, phone, is_active, created_at, updated_at
      `;

      const values = [...Object.values(updateData), id];
      const result = await query(updateQuery, values);

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        message: 'User updated successfully',
        data: {
          user: result.rows[0]
        }
      });
    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update user'
      });
    }
  }
);

// @route   DELETE /api/users/:id
// @desc    Delete user (soft delete)
// @access  Private (Admin only)
router.delete('/:id',
  authenticateToken,
  requireRole(['admin']),
  async (req, res) => {
    try {
      const { id } = req.params;

      // Prevent admin from deleting themselves
      if (req.user.id === id) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete your own account'
        });
      }

      const result = await query(
        'UPDATE users SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        message: 'User deactivated successfully'
      });
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete user'
      });
    }
  }
);

// @route   GET /api/users/:id/bookmarks
// @desc    Get user's bookmarks
// @access  Private (self or admin)
router.get('/:id/bookmarks',
  authenticateToken,
  async (req, res) => {
    try {
      const { id } = req.params;

      // Users can only view their own bookmarks unless they're admin
      if (req.user.role !== 'admin' && req.user.id !== id) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      const bookmarks = await req.user.getBookmarks();

      res.json({
        success: true,
        data: {
          bookmarks
        }
      });
    } catch (error) {
      console.error('Get bookmarks error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch bookmarks'
      });
    }
  }
);

// @route   GET /api/users/:id/shops
// @desc    Get user's shops (for owners)
// @access  Private (self or admin)
router.get('/:id/shops',
  authenticateToken,
  async (req, res) => {
    try {
      const { id } = req.params;

      // Users can only view their own shops unless they're admin
      if (req.user.role !== 'admin' && req.user.id !== id) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      const shops = await req.user.getShops();

      res.json({
        success: true,
        data: {
          shops
        }
      });
    } catch (error) {
      console.error('Get user shops error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch user shops'
      });
    }
  }
);

export default router;
