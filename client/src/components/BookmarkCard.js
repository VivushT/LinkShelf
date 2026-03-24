import React, { useState } from 'react';
import { FiEdit2, FiTrash2, FiExternalLink, FiGlobe } from 'react-icons/fi';

const BookmarkCard = ({ bookmark, onEdit, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete "${bookmark.name}"?`)) {
      setIsDeleting(true);
      try {
        await onDelete(bookmark._id);
      } catch (error) {
        console.error('Delete error:', error);
        setIsDeleting(false);
      }
    }
  };

  const handleVisit = () => {
    window.open(bookmark.url, '_blank', 'noopener,noreferrer');
  };

  const getFaviconUrl = (url) => {
    try {
      const domain = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
    } catch {
      return null;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const truncateUrl = (url, maxLength = 40) => {
    if (url.length <= maxLength) return url;
    return url.substring(0, maxLength) + '...';
  };

  return (
    <div className="bookmark-card">
      <div className="bookmark-header">
        <div className="bookmark-favicon">
          {getFaviconUrl(bookmark.url) && !imageError ? (
            <img
              src={getFaviconUrl(bookmark.url)}
              alt={`${bookmark.name} favicon`}
              onError={() => setImageError(true)}
              className="favicon-img"
            />
          ) : (
            <FiGlobe className="default-favicon" />
          )}
        </div>
        <div className="bookmark-info">
          <h3 className="bookmark-title">{bookmark.name}</h3>
          <a
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="bookmark-url"
            onClick={(e) => {
              e.preventDefault();
              handleVisit();
            }}
          >
            {truncateUrl(bookmark.url)}
          </a>
        </div>
      </div>
      
      <div className="bookmark-meta">
        <span className="bookmark-category">{bookmark.category}</span>
        <span className="bookmark-date">{formatDate(bookmark.dateAdded)}</span>
      </div>
      
      <div className="bookmark-actions">
        <button
          className="btn btn-primary btn-sm"
          onClick={handleVisit}
          title="Visit website"
        >
          <FiExternalLink size={14} />
          Visit
        </button>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => onEdit(bookmark)}
          title="Edit bookmark"
        >
          <FiEdit2 size={14} />
          Edit
        </button>
        <button
          className="btn btn-danger btn-sm"
          onClick={handleDelete}
          disabled={isDeleting}
          title="Delete bookmark"
        >
          {isDeleting ? (
            <span className="loading-spinner"></span>
          ) : (
            <FiTrash2 size={14} />
          )}
          Delete
        </button>
      </div>
    </div>
  );
};

export default BookmarkCard;
