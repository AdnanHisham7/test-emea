const mongoose = require('mongoose');

const ITEM_TYPES = ['lost', 'found'];
const ITEM_CATEGORIES = [
  'ID card',
  'electronics',
  'books',
  'bottle',
  'clothing',
  'other',
];
const ITEM_STATUSES = ['active', 'resolved'];

const itemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: [true, 'Item type (lost or found) is required'],
      enum: ITEM_TYPES,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ITEM_CATEGORIES,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    contactInfo: {
      type: String,
      required: [true, 'Contact information is required'],
      trim: true,
      maxlength: [200, 'Contact info cannot exceed 200 characters'],
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ITEM_STATUSES,
      default: 'active',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

// Indexes for fast newest-first sorting and filtering
itemSchema.index({ createdAt: -1 });
itemSchema.index({ status: 1, type: 1, category: 1 });

const Item = mongoose.model('Item', itemSchema);

module.exports = Item;
module.exports.ITEM_TYPES = ITEM_TYPES;
module.exports.ITEM_CATEGORIES = ITEM_CATEGORIES;
module.exports.ITEM_STATUSES = ITEM_STATUSES;
