import express from 'express';
import { body, validationResult, query as queryValidator } from 'express-validator';
import { query } from '../config/database.js';
import { authenticateToken, requireRole, requireOwnership } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/shops
// @desc    Get all shops with optional filtering
// @access  Public
router.get('/', [
  queryValidator('area').optional().isUUID().withMessage('Invalid area ID'),
  queryValidator('search').optional().isLength({ min: 1, max: 100 }).withMessage('Search term must be 1-100 characters'),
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

    const { area, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE s.is_active = true';
    const queryParams = [];
    let paramCount = 1;

    if (area) {
      whereClause += ` AND s.area_id = $${paramCount}`;
      queryParams.push(area);
      paramCount++;
    }

    if (search) {
      whereClause += ` AND (s.name ILIKE $${paramCount} OR s.description ILIKE $${paramCount})`;
      queryParams.push(`%${search}%`);
      paramCount++;
    }

    const countQuery = `
      SELECT COUNT(*) as total
      FROM shops s
      LEFT JOIN areas a ON s.area_id = a.id
      ${whereClause}
    `;

    const dataQuery = `
      SELECT 
        s.*,
        a.name as area_name,
        u.name as owner_name
      FROM shops s
      LEFT JOIN areas a ON s.area_id = a.id
      LEFT JOIN users u ON s.owner_id = u.id
      ${whereClause}
      ORDER BY s.created_at DESC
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
        shops: dataResult.rows,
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
    console.error('Get shops error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch shops'
    });
  }
});

// @route   GET /api/shops/:id
// @desc    Get shop by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const shopQuery = `
      SELECT 
        s.*,
        a.name as area_name,
        u.name as owner_name,
        u.email as owner_email
      FROM shops s
      LEFT JOIN areas a ON s.area_id = a.id
      LEFT JOIN users u ON s.owner_id = u.id
      WHERE s.id = $1 AND s.is_active = true
    `;

    const result = await query(shopQuery, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Shop not found'
      });
    }

    res.json({
      success: true,
      data: {
        shop: result.rows[0]
      }
    });
  } catch (error) {
    console.error('Get shop error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch shop'
    });
  }
});

// @route   POST /api/shops
// @desc    Create a new shop
// @access  Private (Owner/Admin)
router.post('/', 
  authenticateToken,
  requireRole(['owner', 'admin']),
  [
    body('name').trim().isLength({ min: 2, max: 200 }).withMessage('Name must be 2-200 characters'),
    body('area_id').isUUID().withMessage('Valid area ID required'),
    body('address').trim().isLength({ min: 10, max: 500 }).withMessage('Address must be 10-500 characters'),
    body('phone').optional().isMobilePhone().withMessage('Valid phone number required'),
    body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description must be less than 1000 characters'),
    body('logo_url').optional().isURL().withMessage('Valid logo URL required')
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

      const { name, area_id, address, phone, description, logo_url } = req.body;
      const owner_id = req.user.role === 'admin' ? req.body.owner_id || req.user.id : req.user.id;

      // Verify area exists
      const areaCheck = await query('SELECT id FROM areas WHERE id = $1', [area_id]);
      if (areaCheck.rows.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Area not found'
        });
      }

      const shopQuery = `
        INSERT INTO shops (name, area_id, owner_id, address, phone, description, logo_url)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `;

      const result = await query(shopQuery, [
        name, area_id, owner_id, address, phone, description, logo_url
      ]);

      res.status(201).json({
        success: true,
        message: 'Shop created successfully',
        data: {
          shop: result.rows[0]
        }
      });
    } catch (error) {
      console.error('Create shop error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create shop'
      });
    }
  }
);

// @route   PUT /api/shops/:id
// @desc    Update shop
// @access  Private (Owner/Admin)
router.put('/:id',
  authenticateToken,
  requireOwnership('shop'),
  [
    body('name').optional().trim().isLength({ min: 2, max: 200 }).withMessage('Name must be 2-200 characters'),
    body('area_id').optional().isUUID().withMessage('Valid area ID required'),
    body('address').optional().trim().isLength({ min: 10, max: 500 }).withMessage('Address must be 10-500 characters'),
    body('phone').optional().isMobilePhone().withMessage('Valid phone number required'),
    body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description must be less than 1000 characters'),
    body('logo_url').optional().isURL().withMessage('Valid logo URL required')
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
      const { name, area_id, address, phone, description, logo_url } = req.body;

      // Check if shop exists
      const shopCheck = await query('SELECT id FROM shops WHERE id = $1', [id]);
      if (shopCheck.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Shop not found'
        });
      }

      // If area_id is being updated, verify it exists
      if (area_id) {
        const areaCheck = await query('SELECT id FROM areas WHERE id = $1', [area_id]);
        if (areaCheck.rows.length === 0) {
          return res.status(400).json({
            success: false,
            message: 'Area not found'
          });
        }
      }

      const updateQuery = `
        UPDATE shops 
        SET 
          name = COALESCE($1, name),
          area_id = COALESCE($2, area_id),
          address = COALESCE($3, address),
          phone = COALESCE($4, phone),
          description = COALESCE($5, description),
          logo_url = COALESCE($6, logo_url),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $7
        RETURNING *
      `;

      const result = await query(updateQuery, [
        name, area_id, address, phone, description, logo_url, id
      ]);

      res.json({
        success: true,
        message: 'Shop updated successfully',
        data: {
          shop: result.rows[0]
        }
      });
    } catch (error) {
      console.error('Update shop error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update shop'
      });
    }
  }
);

// @route   DELETE /api/shops/:id
// @desc    Delete shop (soft delete)
// @access  Private (Owner/Admin)
router.delete('/:id',
  authenticateToken,
  requireOwnership('shop'),
  async (req, res) => {
    try {
      const { id } = req.params;

      const result = await query(
        'UPDATE shops SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Shop not found'
        });
      }

      res.json({
        success: true,
        message: 'Shop deleted successfully'
      });
    } catch (error) {
      console.error('Delete shop error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete shop'
      });
    }
  }
);

export default router;

