const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const bookmarkController = require('../controllers/bookmarkController');
const { authenticateToken } = require('../middleware/auth');

// Validation middleware
const bookmarkValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Bookmark name is required')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),
  
  body('url')
    .trim()
    .notEmpty()
    .withMessage('URL is required')
    .matches(/^https?:\/\/.+/)
    .withMessage('URL must start with http:// or https://'),
  
  body('category')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Category cannot exceed 50 characters'),
  
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  
  body('tags.*')
    .optional()
    .trim()
    .isLength({ max: 30 })
    .withMessage('Tag cannot exceed 30 characters'),
  
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean')
];

// Protected routes (require authentication)
router.get('/', authenticateToken, bookmarkController.getAllBookmarks);
router.get('/search', authenticateToken, bookmarkController.searchBookmarks);
router.get('/categories', authenticateToken, bookmarkController.getCategories);
router.get('/tags', authenticateToken, bookmarkController.getTags);
router.get('/:id', authenticateToken, bookmarkController.getBookmarkById);
router.post('/', bookmarkValidation, authenticateToken, bookmarkController.createBookmark);
router.put('/:id', bookmarkValidation, authenticateToken, bookmarkController.updateBookmark);
router.delete('/:id', authenticateToken, bookmarkController.deleteBookmark);

// Public routes (no authentication required)
router.get('/public/discover', bookmarkController.getPublicBookmarks);

module.exports = router;
