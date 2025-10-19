import express from 'express';
import { body, validationResult, query as queryValidator } from 'express-validator';
import { query } from '../config/database.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/categories
// @desc    Get all categories
// @access  Public
router.get('/', [
  queryValidator('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  queryValidator('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const countQuery = 'SELECT COUNT(*) as total FROM categories';
    const dataQuery = `
      SELECT 
        c.*,
        COUNT(o.id) as offer_count
      FROM categories c
      LEFT JOIN offers o ON c.id = o.category_id AND o.is_active = true AND o.valid_till >= CURRENT_DATE
      GROUP BY c.id
      ORDER BY c.name
      LIMIT $1 OFFSET $2
    `;

    const [countResult, dataResult] = await Promise.all([
      query(countQuery),
      query(dataQuery, [limit, offset])
    ]);

    const total = parseInt(countResult.rows[0].total);
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        categories: dataResult.rows,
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
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories'
    });
  }
});

// @route   GET /api/categories/:id
// @desc    Get category by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const categoryQuery = `
      SELECT 
        c.*,
        COUNT(o.id) as offer_count
      FROM categories c
      LEFT JOIN offers o ON c.id = o.category_id AND o.is_active = true AND o.valid_till >= CURRENT_DATE
      WHERE c.id = $1
      GROUP BY c.id
    `;

    const result = await query(categoryQuery, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    res.json({
      success: true,
      data: {
        category: result.rows[0]
      }
    });
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch category'
    });
  }
});

// @route   POST /api/categories
// @desc    Create a new category
// @access  Private (Admin only)
router.post('/',
  authenticateToken,
  requireRole(['admin']),
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
    body('image_url').optional().isURL().withMessage('Valid image URL required')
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

      const { name, image_url } = req.body;

      // Check if category already exists
      const existingCategory = await query('SELECT id FROM categories WHERE name = $1', [name]);
      if (existingCategory.rows.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'Category with this name already exists'
        });
      }

      const categoryQuery = `
        INSERT INTO categories (name, image_url)
        VALUES ($1, $2)
        RETURNING *
      `;

      const result = await query(categoryQuery, [name, image_url]);

      res.status(201).json({
        success: true,
        message: 'Category created successfully',
        data: {
          category: result.rows[0]
        }
      });
    } catch (error) {
      console.error('Create category error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create category'
      });
    }
  }
);

// @route   PUT /api/categories/:id
// @desc    Update category
// @access  Private (Admin only)
router.put('/:id',
  authenticateToken,
  requireRole(['admin']),
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
    body('image_url').optional().isURL().withMessage('Valid image URL required')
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
      const { name, image_url } = req.body;

      // Check if category exists
      const categoryCheck = await query('SELECT id FROM categories WHERE id = $1', [id]);
      if (categoryCheck.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      // If name is being updated, check for duplicates
      if (name) {
        const duplicateCheck = await query('SELECT id FROM categories WHERE name = $1 AND id != $2', [name, id]);
        if (duplicateCheck.rows.length > 0) {
          return res.status(409).json({
            success: false,
            message: 'Category with this name already exists'
          });
        }
      }

      const updateQuery = `
        UPDATE categories 
        SET 
          name = COALESCE($1, name),
          image_url = COALESCE($2, image_url)
        WHERE id = $3
        RETURNING *
      `;

      const result = await query(updateQuery, [name, image_url, id]);

      res.json({
        success: true,
        message: 'Category updated successfully',
        data: {
          category: result.rows[0]
        }
      });
    } catch (error) {
      console.error('Update category error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update category'
      });
    }
  }
);

// @route   DELETE /api/categories/:id
// @desc    Delete category
// @access  Private (Admin only)
router.delete('/:id',
  authenticateToken,
  requireRole(['admin']),
  async (req, res) => {
    try {
      const { id } = req.params;

      // Check if category has associated offers
      const offersCheck = await query('SELECT COUNT(*) as count FROM offers WHERE category_id = $1', [id]);
      const offerCount = parseInt(offersCheck.rows[0].count);

      if (offerCount > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot delete category. It has ${offerCount} associated offers.`
        });
      }

      const result = await query('DELETE FROM categories WHERE id = $1 RETURNING *', [id]);

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      res.json({
        success: true,
        message: 'Category deleted successfully'
      });
    } catch (error) {
      console.error('Delete category error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete category'
      });
    }
  }
);

export default router;

