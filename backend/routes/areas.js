import express from 'express';
import { body, validationResult, query as queryValidator } from 'express-validator';
import { query } from '../config/database.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/areas
// @desc    Get all areas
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

    const countQuery = 'SELECT COUNT(*) as total FROM areas';
    const dataQuery = `
      SELECT 
        a.*,
        COUNT(s.id) as shop_count,
        COUNT(o.id) as offer_count
      FROM areas a
      LEFT JOIN shops s ON a.id = s.area_id AND s.is_active = true
      LEFT JOIN offers o ON s.id = o.shop_id AND o.is_active = true AND o.valid_till >= CURRENT_DATE
      GROUP BY a.id
      ORDER BY a.name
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
        areas: dataResult.rows,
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
    console.error('Get areas error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch areas'
    });
  }
});

// @route   GET /api/areas/:id
// @desc    Get area by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const areaQuery = `
      SELECT 
        a.*,
        COUNT(s.id) as shop_count,
        COUNT(o.id) as offer_count
      FROM areas a
      LEFT JOIN shops s ON a.id = s.area_id AND s.is_active = true
      LEFT JOIN offers o ON s.id = o.shop_id AND o.is_active = true AND o.valid_till >= CURRENT_DATE
      WHERE a.id = $1
      GROUP BY a.id
    `;

    const result = await query(areaQuery, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Area not found'
      });
    }

    res.json({
      success: true,
      data: {
        area: result.rows[0]
      }
    });
  } catch (error) {
    console.error('Get area error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch area'
    });
  }
});

// @route   POST /api/areas
// @desc    Create a new area
// @access  Private (Admin only)
router.post('/',
  authenticateToken,
  requireRole(['admin']),
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters')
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

      const { name } = req.body;

      // Check if area already exists
      const existingArea = await query('SELECT id FROM areas WHERE name = $1', [name]);
      if (existingArea.rows.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'Area with this name already exists'
        });
      }

      const areaQuery = `
        INSERT INTO areas (name)
        VALUES ($1)
        RETURNING *
      `;

      const result = await query(areaQuery, [name]);

      res.status(201).json({
        success: true,
        message: 'Area created successfully',
        data: {
          area: result.rows[0]
        }
      });
    } catch (error) {
      console.error('Create area error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create area'
      });
    }
  }
);

// @route   PUT /api/areas/:id
// @desc    Update area
// @access  Private (Admin only)
router.put('/:id',
  authenticateToken,
  requireRole(['admin']),
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters')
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
      const { name } = req.body;

      // Check if area exists
      const areaCheck = await query('SELECT id FROM areas WHERE id = $1', [id]);
      if (areaCheck.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Area not found'
        });
      }

      // If name is being updated, check for duplicates
      if (name) {
        const duplicateCheck = await query('SELECT id FROM areas WHERE name = $1 AND id != $2', [name, id]);
        if (duplicateCheck.rows.length > 0) {
          return res.status(409).json({
            success: false,
            message: 'Area with this name already exists'
          });
        }
      }

      const updateQuery = `
        UPDATE areas 
        SET name = COALESCE($1, name)
        WHERE id = $2
        RETURNING *
      `;

      const result = await query(updateQuery, [name, id]);

      res.json({
        success: true,
        message: 'Area updated successfully',
        data: {
          area: result.rows[0]
        }
      });
    } catch (error) {
      console.error('Update area error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update area'
      });
    }
  }
);

// @route   DELETE /api/areas/:id
// @desc    Delete area
// @access  Private (Admin only)
router.delete('/:id',
  authenticateToken,
  requireRole(['admin']),
  async (req, res) => {
    try {
      const { id } = req.params;

      // Check if area has associated shops
      const shopsCheck = await query('SELECT COUNT(*) as count FROM shops WHERE area_id = $1', [id]);
      const shopCount = parseInt(shopsCheck.rows[0].count);

      if (shopCount > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot delete area. It has ${shopCount} associated shops.`
        });
      }

      const result = await query('DELETE FROM areas WHERE id = $1 RETURNING *', [id]);

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Area not found'
        });
      }

      res.json({
        success: true,
        message: 'Area deleted successfully'
      });
    } catch (error) {
      console.error('Delete area error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete area'
      });
    }
  }
);

export default router;
