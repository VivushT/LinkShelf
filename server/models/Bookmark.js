const mongoose = require('mongoose');

const bookmarkSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Bookmark name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  url: {
    type: String,
    required: [true, 'URL is required'],
    trim: true,
    validate: {
      validator: function(v) {
        return /^https?:\/\/.+/.test(v);
      },
      message: 'URL must start with http:// or https://'
    }
  },
  category: {
    type: String,
    default: 'Uncategorized',
    trim: true,
    maxlength: [50, 'Category cannot exceed 50 characters']
  },
  dateAdded: {
    type: Date,
    default: Date.now
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }]
}, {
  timestamps: true
});

// Create index for better search performance
bookmarkSchema.index({ name: 'text', url: 'text', category: 'text', tags: 'text' });
bookmarkSchema.index({ user: 1, url: 1 }, { unique: true });
bookmarkSchema.index({ user: 1, category: 1 });
bookmarkSchema.index({ user: 1, dateAdded: -1 });

module.exports = mongoose.model('Bookmark', bookmarkSchema);
