const express = require('express');
const { body } = require('express-validator');
const {
  getItems,
  getMyItems,
  getItemById,
  createItem,
  updateItem,
  toggleResolveItem,
  deleteItem,
} = require('../controllers/itemController');
const { ITEM_TYPES, ITEM_CATEGORIES, ITEM_STATUSES } = require('../models/Item');
const { protect } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

const createItemValidation = [
  body('type')
    .isIn(ITEM_TYPES)
    .withMessage('Type must be either "lost" or "found".'),
  body('title')
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required.')
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters.'),
  body('category')
    .isIn(ITEM_CATEGORIES)
    .withMessage('Please choose a valid category.'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required.')
    .isLength({ max: 120 })
    .withMessage('Location cannot exceed 120 characters.'),
  body('date').isISO8601().withMessage('Please provide a valid date.'),
  body('contactInfo')
    .trim()
    .notEmpty()
    .withMessage('Contact info is required.')
    .isLength({ max: 200 })
    .withMessage('Contact info cannot exceed 200 characters.'),
  body('imageUrl')
    .optional({ values: 'falsy' })
    .isURL()
    .withMessage('Image URL must be a valid URL.'),
];

const updateItemValidation = [
  body('type')
    .optional()
    .isIn(ITEM_TYPES)
    .withMessage('Type must be either "lost" or "found".'),
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters.'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Description cannot be empty.')
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters.'),
  body('category')
    .optional()
    .isIn(ITEM_CATEGORIES)
    .withMessage('Please choose a valid category.'),
  body('location')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Location cannot be empty.')
    .isLength({ max: 120 })
    .withMessage('Location cannot exceed 120 characters.'),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date.'),
  body('contactInfo')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Contact info cannot be empty.')
    .isLength({ max: 200 })
    .withMessage('Contact info cannot exceed 200 characters.'),
  body('imageUrl')
    .optional({ values: 'falsy' })
    .isURL()
    .withMessage('Image URL must be a valid URL.'),
  body('status')
    .optional()
    .isIn(ITEM_STATUSES)
    .withMessage('Status must be "active" or "resolved".'),
];

// Public browse & detail routes (keep /mine before /:id!)
router.get('/', getItems);
router.get('/mine', protect, getMyItems);
router.get('/:id', getItemById);

// Protected create, update, resolve, delete routes
router.post('/', protect, createItemValidation, handleValidationErrors, createItem);
router.put('/:id', protect, updateItemValidation, handleValidationErrors, updateItem);
router.patch('/:id/resolve', protect, toggleResolveItem);
router.delete('/:id', protect, deleteItem);

module.exports = router;
