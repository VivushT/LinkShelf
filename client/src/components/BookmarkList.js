import React from 'react';
import BookmarkCard from './BookmarkCard';
import { FiPlus } from 'react-icons/fi';

const BookmarkList = ({ 
  bookmarks, 
  categories, 
  selectedCategory, 
  onCategoryChange,
  onEdit, 
  onDelete, 
  onAddNew,
  isLoading,
  searchTerm 
}) => {
  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner large"></div>
        <p>Loading bookmarks...</p>
      </div>
    );
  }

  if (bookmarks.length === 0) {
    const isSearching = searchTerm && searchTerm.trim();
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <FiPlus size={48} />
        </div>
        <h2>
          {isSearching ? 'No bookmarks found' : 'No bookmarks yet'}
        </h2>
        <p>
          {isSearching 
            ? `No bookmarks match "${searchTerm}". Try a different search term.`
            : 'Start building your personal bookmark collection by adding your first bookmark.'
          }
        </p>
        {!isSearching && (
          <button className="btn btn-primary btn-lg" onClick={onAddNew}>
            <FiPlus size={16} />
            Add Your First Bookmark
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="bookmark-list">
      <div className="bookmark-list-header">
        <div className="bookmark-stats">
          <span className="bookmark-count">
            {bookmarks.length} {bookmarks.length === 1 ? 'bookmark' : 'bookmarks'}
          </span>
          {searchTerm && (
            <span className="search-indicator">
              Searching for "{searchTerm}"
            </span>
          )}
        </div>
      </div>
      
      <div className="bookmark-grid">
        {bookmarks.map(bookmark => (
          <BookmarkCard
            key={bookmark._id}
            bookmark={bookmark}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
};

export default BookmarkList;
