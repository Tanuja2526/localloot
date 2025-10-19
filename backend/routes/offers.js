import express from 'express';
import { body, validationResult, query as queryValidator } from 'express-validator';
import { query } from '../config/database.js';
import { authenticateToken, requireRole, requireOwnership, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/offers
// @desc    Get all offers with optional filtering
// @access  Public
router.get('/', [
  queryValidator('shop').optional().isUUID().withMessage('Invalid shop ID'),
  queryValidator('category').optional().isUUID().withMessage('Invalid category ID'),
  queryValidator('area').optional().isUUID().withMessage('Invalid area ID'),
  queryValidator('search').optional().isLength({ min: 1, max: 100 }).withMessage('Search term must be 1-100 characters'),
  queryValidator('min_discount').optional().isFloat({ min: 0, max: 100 }).withMessage('Min discount must be 0-100'),
  queryValidator('max_discount').optional().isFloat({ min: 0, max: 100 }).withMessage('Max discount must be 0-100'),
  queryValidator('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  queryValidator('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], optionalAuth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { 
      shop, 
      category, 
      area, 
      search, 
      min_discount, 
      max_discount, 
      page = 1, 
      limit = 20 
    } = req.query;
    
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE o.is_active = true AND o.valid_till >= CURRENT_DATE';
    const queryParams = [];
    let paramCount = 1;

    if (shop) {
      whereClause += ` AND o.shop_id = $${paramCount}`;
      queryParams.push(shop);
      paramCount++;
    }

    if (category) {
      whereClause += ` AND o.category_id = $${paramCount}`;
      queryParams.push(category);
      paramCount++;
    }

    if (area) {
      whereClause += ` AND s.area_id = $${paramCount}`;
      queryParams.push(area);
      paramCount++;
    }

    if (search) {
      whereClause += ` AND (o.title ILIKE $${paramCount} OR o.description ILIKE $${paramCount})`;
      queryParams.push(`%${search}%`);
      paramCount++;
    }

    if (min_discount) {
      whereClause += ` AND o.discount_percentage >= $${paramCount}`;
      queryParams.push(min_discount);
      paramCount++;
    }

    if (max_discount) {
      whereClause += ` AND o.discount_percentage <= $${paramCount}`;
      queryParams.push(max_discount);
      paramCount++;
    }

    const countQuery = `
      SELECT COUNT(*) as total
      FROM offers o
      LEFT JOIN shops s ON o.shop_id = s.id
      LEFT JOIN categories c ON o.category_id = c.id
      ${whereClause}
    `;

    const dataQuery = `
      SELECT 
        o.*,
        s.name as shop_name,
        s.address as shop_address,
        s.phone as shop_phone,
        s.logo_url as shop_logo,
        a.name as area_name,
        c.name as category_name,
        CASE WHEN ub.id IS NOT NULL THEN true ELSE false END as is_bookmarked
      FROM offers o
      LEFT JOIN shops s ON o.shop_id = s.id
      LEFT JOIN areas a ON s.area_id = a.id
      LEFT JOIN categories c ON o.category_id = c.id
      LEFT JOIN user_bookmarks ub ON o.id = ub.offer_id AND ub.user_id = $${paramCount}
      ${whereClause}
      ORDER BY o.created_at DESC
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `;

    const userId = req.user ? req.user.id : null;
    queryParams.push(userId, limit, offset);

    const [countResult, dataResult] = await Promise.all([
      query(countQuery, queryParams.slice(0, -3)),
      query(dataQuery, queryParams)
    ]);

    const total = parseInt(countResult.rows[0].total);
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        offers: dataResult.rows,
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
    console.error('Get offers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch offers'
    });
  }
});

// @route   GET /api/offers/:id
// @desc    Get offer by ID
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const offerQuery = `
      SELECT 
        o.*,
        s.name as shop_name,
        s.address as shop_address,
        s.phone as shop_phone,
        s.logo_url as shop_logo,
        a.name as area_name,
        c.name as category_name,
        CASE WHEN ub.id IS NOT NULL THEN true ELSE false END as is_bookmarked
      FROM offers o
      LEFT JOIN shops s ON o.shop_id = s.id
      LEFT JOIN areas a ON s.area_id = a.id
      LEFT JOIN categories c ON o.category_id = c.id
      LEFT JOIN user_bookmarks ub ON o.id = ub.offer_id AND ub.user_id = $2
      WHERE o.id = $1 AND o.is_active = true
    `;

    const userId = req.user ? req.user.id : null;
    const result = await query(offerQuery, [id, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found'
      });
    }

    res.json({
      success: true,
      data: {
        offer: result.rows[0]
      }
    });
  } catch (error) {
    console.error('Get offer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch offer'
    });
  }
});

// @route   POST /api/offers
// @desc    Create a new offer
// @access  Private (Owner/Admin)
router.post('/',
  authenticateToken,
  requireRole(['owner', 'admin']),
  [
    body('shop_id').isUUID().withMessage('Valid shop ID required'),
    body('category_id').isUUID().withMessage('Valid category ID required'),
    body('title').trim().isLength({ min: 2, max: 200 }).withMessage('Title must be 2-200 characters'),
    body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description must be less than 1000 characters'),
    body('discount_percentage').isFloat({ min: 0, max: 100 }).withMessage('Discount must be 0-100'),
    body('valid_till').isISO8601().withMessage('Valid date required'),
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

      const { shop_id, category_id, title, description, discount_percentage, valid_till, image_url } = req.body;

      // Verify shop exists and user has permission
      const shopQuery = `
        SELECT s.id, s.owner_id 
        FROM shops s 
        WHERE s.id = $1 AND s.is_active = true
      `;
      const shopResult = await query(shopQuery, [shop_id]);

      if (shopResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Shop not found'
        });
      }

      // Check ownership (unless admin)
      if (req.user.role !== 'admin' && shopResult.rows[0].owner_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only create offers for your own shops'
        });
      }

      // Verify category exists
      const categoryCheck = await query('SELECT id FROM categories WHERE id = $1', [category_id]);
      if (categoryCheck.rows.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Category not found'
        });
      }

      const offerQuery = `
        INSERT INTO offers (shop_id, category_id, title, description, discount_percentage, valid_till, image_url)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `;

      const result = await query(offerQuery, [
        shop_id, category_id, title, description, discount_percentage, valid_till, image_url
      ]);

      res.status(201).json({
        success: true,
        message: 'Offer created successfully',
        data: {
          offer: result.rows[0]
        }
      });
    } catch (error) {
      console.error('Create offer error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create offer'
      });
    }
  }
);

// @route   PUT /api/offers/:id
// @desc    Update offer
// @access  Private (Owner/Admin)
router.put('/:id',
  authenticateToken,
  requireOwnership('offer'),
  [
    body('title').optional().trim().isLength({ min: 2, max: 200 }).withMessage('Title must be 2-200 characters'),
    body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description must be less than 1000 characters'),
    body('discount_percentage').optional().isFloat({ min: 0, max: 100 }).withMessage('Discount must be 0-100'),
    body('valid_till').optional().isISO8601().withMessage('Valid date required'),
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
      const { title, description, discount_percentage, valid_till, image_url } = req.body;

      const updateQuery = `
        UPDATE offers 
        SET 
          title = COALESCE($1, title),
          description = COALESCE($2, description),
          discount_percentage = COALESCE($3, discount_percentage),
          valid_till = COALESCE($4, valid_till),
          image_url = COALESCE($5, image_url),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $6
        RETURNING *
      `;

      const result = await query(updateQuery, [
        title, description, discount_percentage, valid_till, image_url, id
      ]);

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Offer not found'
        });
      }

      res.json({
        success: true,
        message: 'Offer updated successfully',
        data: {
          offer: result.rows[0]
        }
      });
    } catch (error) {
      console.error('Update offer error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update offer'
      });
    }
  }
);

// @route   DELETE /api/offers/:id
// @desc    Delete offer (soft delete)
// @access  Private (Owner/Admin)
router.delete('/:id',
  authenticateToken,
  requireOwnership('offer'),
  async (req, res) => {
    try {
      const { id } = req.params;

      const result = await query(
        'UPDATE offers SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Offer not found'
        });
      }

      res.json({
        success: true,
        message: 'Offer deleted successfully'
      });
    } catch (error) {
      console.error('Delete offer error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete offer'
      });
    }
  }
);

// @route   POST /api/offers/:id/bookmark
// @desc    Bookmark an offer
// @access  Private
router.post('/:id/bookmark',
  authenticateToken,
  async (req, res) => {
    try {
      const { id } = req.params;

      // Verify offer exists
      const offerCheck = await query('SELECT id FROM offers WHERE id = $1 AND is_active = true', [id]);
      if (offerCheck.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Offer not found'
        });
      }

      const result = await req.user.addBookmark(id);

      res.json({
        success: true,
        message: 'Offer bookmarked successfully',
        data: result
      });
    } catch (error) {
      console.error('Bookmark offer error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to bookmark offer'
      });
    }
  }
);

// @route   DELETE /api/offers/:id/bookmark
// @desc    Remove bookmark from an offer
// @access  Private
router.delete('/:id/bookmark',
  authenticateToken,
  async (req, res) => {
    try {
      const { id } = req.params;

      const success = await req.user.removeBookmark(id);

      if (!success) {
        return res.status(404).json({
          success: false,
          message: 'Bookmark not found'
        });
      }

      res.json({
        success: true,
        message: 'Bookmark removed successfully'
      });
    } catch (error) {
      console.error('Remove bookmark error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to remove bookmark'
      });
    }
  }
);

export default router;

