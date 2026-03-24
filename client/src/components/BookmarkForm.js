import React, { useState, useEffect } from 'react';
import { FiX, FiSave } from 'react-icons/fi';

const BookmarkForm = ({ bookmark, onSave, onCancel, error: externalError }) => {
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    category: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (bookmark) {
      setFormData({
        name: bookmark.name || '',
        url: bookmark.url || '',
        category: bookmark.category || ''
      });
    } else {
      setFormData({
        name: '',
        url: '',
        category: ''
      });
    }
    setErrors({});
  }, [bookmark]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Bookmark name is required';
    }

    if (!formData.url.trim()) {
      newErrors.url = 'URL is required';
    } else if (!/^https?:\/\/.+/.test(formData.url)) {
      newErrors.url = 'URL must start with http:// or https://';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({}); // Clear previous errors
    
    try {
      await onSave(formData);
      // If onSave succeeds, the form should be closed by the parent
      // Don't show any error message on success
    } catch (error) {
      console.error('Save error:', error);
      // Show the error to the user only if there's actually an error
      setErrors({ 
        submit: error.message || 'Failed to save bookmark' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear errors for this field when user starts typing
    if (errors[name] || errors.submit) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
        submit: ''
      }));
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2>{bookmark ? 'Edit Bookmark' : 'Add New Bookmark'}</h2>
          <button
            className="btn btn-icon"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            <FiX size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="bookmark-form">
          <div className="form-group">
            <label htmlFor="name">Bookmark Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`form-control ${errors.name ? 'error' : ''}`}
              placeholder="e.g., Google"
              maxLength="100"
              disabled={isSubmitting}
            />
            {errors.name && <span className="error-message">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="url">URL *</label>
            <input
              type="url"
              id="url"
              name="url"
              value={formData.url}
              onChange={handleChange}
              className={`form-control ${errors.url ? 'error' : ''}`}
              placeholder="e.g., https://www.google.com"
              disabled={isSubmitting}
            />
            {errors.url && <span className="error-message">{errors.url}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <input
              type="text"
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="form-control"
              placeholder="e.g., Search, Social, Work"
              maxLength="50"
              disabled={isSubmitting}
            />
            <small className="form-help">Optional - helps organize your bookmarks</small>
          </div>

          {/* Display submit error */}
          {errors.submit && (
            <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
              {errors.submit}
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="loading-spinner"></span>
                  Saving...
                </>
              ) : (
                <>
                  <FiSave size={16} />
                  {bookmark ? 'Update' : 'Save'} Bookmark
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookmarkForm;
