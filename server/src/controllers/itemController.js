const Item = require('../models/Item');

/**
 * Escapes special characters so user search input is safe inside a MongoDB $regex.
 */
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/items
 * Lists lost/found items newest first with optional filters and search.
 * Resolved items are hidden unless ?includeResolved=true is passed.
 */
async function getItems(req, res, next) {
  try {
    const { type, category, location, search, includeResolved } = req.query;
    const query = {};

    // Hide resolved items by default
    if (includeResolved !== 'true') {
      query.status = 'active';
    }

    if (type && ['lost', 'found'].includes(type)) {
      query.type = type;
    }

    if (category && category.trim() !== '') {
      query.category = category.trim();
    }

    if (location && location.trim() !== '') {
      query.location = { $regex: escapeRegex(location.trim()), $options: 'i' };
    }

    if (search && search.trim() !== '') {
      const pattern = escapeRegex(search.trim());
      query.$or = [
        { title: { $regex: pattern, $options: 'i' } },
        { description: { $regex: pattern, $options: 'i' } },
        { location: { $regex: pattern, $options: 'i' } },
      ];
    }

    const items = await Item.find(query)
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });

    return res.status(200).json({ items });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/items/mine
 * Returns all items posted by the authenticated user (active + resolved).
 */
async function getMyItems(req, res, next) {
  try {
    const items = await Item.find({ user: req.user._id })
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });

    return res.status(200).json({ items });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/items/:id
 * Returns full details for a single item.
 */
async function getItemById(req, res, next) {
  try {
    const item = await Item.findById(req.params.id).populate(
      'user',
      'name email role'
    );

    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    return res.status(200).json({ item });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/items
 * Creates a new lost or found item owned by the logged-in user.
 */
async function createItem(req, res, next) {
  try {
    const {
      type,
      title,
      description,
      category,
      location,
      date,
      contactInfo,
      imageUrl,
    } = req.body;

    const item = await Item.create({
      type,
      title,
      description,
      category,
      location,
      date,
      contactInfo,
      imageUrl: imageUrl || '',
      status: 'active',
      user: req.user._id,
    });

    await item.populate('user', 'name email role');
    return res.status(201).json({ item });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/items/:id
 * Updates an item. Only the item owner may edit it.
 */
async function updateItem(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    if (item.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: 'You can only edit your own posts.' });
    }

    const allowedFields = [
      'type',
      'title',
      'description',
      'category',
      'location',
      'date',
      'contactInfo',
      'imageUrl',
      'status',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        item[field] = req.body[field];
      }
    }

    await item.save();
    await item.populate('user', 'name email role');
    return res.status(200).json({ item });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/items/:id/resolve
 * Marks an item as resolved (or toggles back to active). Owner only.
 */
async function toggleResolveItem(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    if (item.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: 'You can only update your own posts.' });
    }

    const requestedStatus = req.body?.status;
    if (requestedStatus && ['active', 'resolved'].includes(requestedStatus)) {
      item.status = requestedStatus;
    } else {
      item.status = item.status === 'resolved' ? 'active' : 'resolved';
    }

    await item.save();
    await item.populate('user', 'name email role');
    return res.status(200).json({ item });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/items/:id
 * Deletes an item. Allowed for the item owner or any admin user.
 */
async function deleteItem(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    const isOwner = item.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res
        .status(403)
        .json({ message: 'Not authorized to delete this post.' });
    }

    await item.deleteOne();
    return res.status(200).json({ message: 'Item deleted successfully.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getItems,
  getMyItems,
  getItemById,
  createItem,
  updateItem,
  toggleResolveItem,
  deleteItem,
};
