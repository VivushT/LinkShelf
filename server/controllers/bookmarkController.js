const Bookmark = require('../models/Bookmark');
const { validationResult } = require('express-validator');

// Get all bookmarks for authenticated user
exports.getAllBookmarks = async (req, res) => {
  try {
    const { page = 1, limit = 50, sort = 'dateAdded', order = 'desc' } = req.query;
    const skip = (page - 1) * limit;
    
    const sortOrder = order === 'desc' ? -1 : 1;
    const sortOptions = { [sort]: sortOrder };
    
    const bookmarks = await Bookmark.find({ user: req.user._id })
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('user', 'username');
    
    const total = await Bookmark.countDocuments({ user: req.user._id });
    
    res.json({
      bookmarks,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalBookmarks: total
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch bookmarks', message: error.message });
  }
};

// Get single bookmark
exports.getBookmarkById = async (req, res) => {
  try {
    const bookmark = await Bookmark.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    }).populate('user', 'username');
    
    if (!bookmark) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }
    
    res.json(bookmark);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch bookmark', message: error.message });
  }
};

// Create new bookmark
exports.createBookmark = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, url, category, tags, isPublic } = req.body;
    
    // Normalize URL for comparison (remove www, trailing slashes, convert to lowercase)
    const normalizedUrl = url.toLowerCase()
      .replace(/^https?:\/\/(www\.)?/, '')
      .replace(/\/$/, '');
    
    // Check if URL already exists for this user (case-insensitive)
    const existingBookmark = await Bookmark.findOne({ 
      user: req.user._id,
      $or: [
        { url: url },
        { url: normalizedUrl }
      ]
    });
    
    if (existingBookmark) {
      return res.status(400).json({ 
        error: 'Bookmark with this URL already exists',
        existingBookmark: {
          id: existingBookmark._id,
          name: existingBookmark.name,
          url: existingBookmark.url,
          category: existingBookmark.category
        }
      });
    }

    const bookmark = new Bookmark({
      name,
      url,
      category: category || 'Uncategorized',
      tags: tags || [],
      isPublic: isPublic || false,
      user: req.user._id
    });

    const savedBookmark = await bookmark.save();
    await savedBookmark.populate('user', 'username');
    res.status(201).json(savedBookmark);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ 
        error: 'Bookmark with this URL already exists',
        message: 'This URL is already in your bookmarks'
      });
    }
    res.status(500).json({ error: 'Failed to create bookmark', message: error.message });
  }
};

// Update bookmark
exports.updateBookmark = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, url, category, tags, isPublic } = req.body;
    
    // Normalize URL for comparison
    const normalizedUrl = url.toLowerCase()
      .replace(/^https?:\/\/(www\.)?/, '')
      .replace(/\/$/, '');
    
    // Check if URL already exists (excluding current bookmark)
    const existingBookmark = await Bookmark.findOne({ 
      user: req.user._id,
      _id: { $ne: req.params.id },
      $or: [
        { url: url },
        { url: normalizedUrl }
      ]
    });
    
    if (existingBookmark) {
      return res.status(400).json({ 
        error: 'Bookmark with this URL already exists',
        message: 'This URL is already in your bookmarks'
      });
    }

    const bookmark = await Bookmark.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { 
        name, 
        url, 
        category: category || 'Uncategorized',
        tags: tags || [],
        isPublic: isPublic || false
      },
      { new: true, runValidators: true }
    ).populate('user', 'username');

    if (!bookmark) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }

    res.json(bookmark);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update bookmark', message: error.message });
  }
};

// Delete bookmark
exports.deleteBookmark = async (req, res) => {
  try {
    const bookmark = await Bookmark.findOneAndDelete({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!bookmark) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }
    
    res.json({ message: 'Bookmark deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete bookmark', message: error.message });
  }
};

// Search bookmarks
exports.searchBookmarks = async (req, res) => {
  try {
    const { q, category, tags } = req.query;
    let searchQuery = { user: req.user._id };
    
    if (q) {
      // Search by bookmark name (case-insensitive)
      searchQuery.name = { $regex: q, $options: 'i' };
    }
    
    if (category && category !== 'all') {
      searchQuery.category = category;
    }
    
    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : [tags];
      searchQuery.tags = { $in: tagArray };
    }
    
    const bookmarks = await Bookmark.find(searchQuery)
      .sort({ dateAdded: -1 })
      .limit(100)
      .populate('user', 'username');
    
    res.json(bookmarks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to search bookmarks', message: error.message });
  }
};

// Get all unique categories for user
exports.getCategories = async (req, res) => {
  try {
    const categories = await Bookmark.distinct('category', { user: req.user._id });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories', message: error.message });
  }
};

// Get all unique tags for user
exports.getTags = async (req, res) => {
  try {
    const tags = await Bookmark.distinct('tags', { user: req.user._id });
    res.json(tags);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tags', message: error.message });
  }
};

// Get public bookmarks (for discovery)
exports.getPublicBookmarks = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;
    
    const bookmarks = await Bookmark.find({ isPublic: true })
      .sort({ dateAdded: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('user', 'username');
    
    const total = await Bookmark.countDocuments({ isPublic: true });
    
    res.json({
      bookmarks,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalBookmarks: total
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch public bookmarks', message: error.message });
  }
};
