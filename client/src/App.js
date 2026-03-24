import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider, useToast } from './contexts/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import BookmarkForm from './components/BookmarkForm';
import BookmarkList from './components/BookmarkList';
import SearchBar from './components/SearchBar';
import FilterDropdown from './components/FilterDropdown';
import Login from './components/Login';
import Register from './components/Register';
import Profile from './components/Profile';
import apiService from './services/api';
import { FiPlus, FiDownload, FiUpload, FiFileText, FiSun, FiMoon } from 'react-icons/fi';

// Dashboard component
const Dashboard = () => {
  const [stats, setStats] = useState({ totalBookmarks: 0, categories: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const bookmarksResponse = await apiService.getBookmarks();
        const categories = await apiService.getCategories();
        
        // Handle both formats: direct array or nested object
        const bookmarks = bookmarksResponse.bookmarks || bookmarksResponse;
        const totalBookmarks = bookmarksResponse.pagination?.totalBookmarks || bookmarks.length;
        
        setStats({
          totalBookmarks: totalBookmarks,
          categories: categories.length
        });
      } catch (error) {
        console.error('Failed to load dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome to Link Shelf</h1>
        <p>Your personal bookmark manager</p>
      </div>
      
      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>📚 Total Bookmarks</h3>
          <p className="stat-number">{loading ? '...' : stats.totalBookmarks}</p>
        </div>
        <div className="stat-card">
          <h3>🏷️ Categories</h3>
          <p className="stat-number">{loading ? '...' : stats.categories}</p>
        </div>
      </div>

      <div className="dashboard-actions">
        <button className="btn btn-primary btn-lg" onClick={() => window.location.href = '/bookmarks'}>
          <FiPlus size={20} />
          Manage Your Bookmarks
        </button>
      </div>
    </div>
  );
};

// Bookmarks page component
const BookmarksPage = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const { addToast } = useToast();

  // Load initial data
  useEffect(() => {
    loadBookmarks();
    loadCategories();
  }, []);

  // Load bookmarks
  const loadBookmarks = async (search = '', category = 'all') => {
    try {
      setLoading(true);
      setError(null);
      
      let data;
      if (search || category !== 'all') {
        data = await apiService.searchBookmarks(search, category);
      } else {
        data = await apiService.getBookmarks();
      }
      
      setBookmarks(data.bookmarks || data);
    } catch (err) {
      setError('Failed to load bookmarks. Please try again.');
      console.error('Load bookmarks error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load categories
  const loadCategories = async () => {
    try {
      const data = await apiService.getCategories();
      setCategories(data);
    } catch (err) {
      console.error('Load categories error:', err);
    }
  };

  // Handle search
  const handleSearch = (term) => {
    setSearchTerm(term);
    loadBookmarks(term, selectedCategory);
  };

  // Handle clear search
  const handleClearSearch = () => {
    setSearchTerm('');
    loadBookmarks('', selectedCategory);
  };

  // Handle category filter
  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    loadBookmarks(searchTerm, category);
  };

  // Handle add/edit bookmark
  const handleSaveBookmark = async (bookmarkData) => {
    try {
      if (editingBookmark) {
        await apiService.updateBookmark(editingBookmark._id, bookmarkData);
        addToast('Bookmark updated successfully', 'success');
      } else {
        await apiService.createBookmark(bookmarkData);
        addToast('Bookmark created successfully', 'success');
      }
      
      // Success - close form and reload data
      setShowForm(false);
      setEditingBookmark(null);
      setError(null); // Clear any previous errors
      loadBookmarks(searchTerm, selectedCategory);
      loadCategories();
    } catch (err) {
      console.error('Bookmark save error:', err);
      let errorMessage = 'Failed to save bookmark';
      
      // Handle duplicate bookmark error specifically
      if (err.message && err.message.includes('already exists')) {
        errorMessage = 'This bookmark already exists in your collection';
        if (err.response && err.response.data && err.response.data.existingBookmark) {
          const existing = err.response.data.existingBookmark;
          errorMessage += ` (found in "${existing.category}" category)`;
        }
      } else if (err.response && err.response.data && err.response.data.error) {
        if (err.response.data.error.includes('already exists')) {
          errorMessage = 'This bookmark already exists in your collection';
          if (err.response.data.existingBookmark) {
            const existing = err.response.data.existingBookmark;
            errorMessage += ` (found in "${existing.category}" category)`;
          }
        } else {
          errorMessage = err.response.data.error;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      addToast(errorMessage, 'error');
      throw err; // Re-throw to let the form know there was an error
    }
  };

  // Handle delete bookmark
  const handleDeleteBookmark = async (id) => {
    try {
      await apiService.deleteBookmark(id);
      addToast('Bookmark deleted successfully', 'success');
      loadBookmarks(searchTerm, selectedCategory);
      loadCategories();
    } catch (err) {
      const errorMessage = err.message || 'Failed to delete bookmark';
      setError(errorMessage);
      addToast(errorMessage, 'error');
      throw err;
    }
  };

  // Handle edit bookmark
  const handleEditBookmark = (bookmark) => {
    setEditingBookmark(bookmark);
    setShowForm(true);
    setError(null); // Clear any previous errors
  };

  // Handle add new bookmark
  const handleAddNew = () => {
    setEditingBookmark(null);
    setShowForm(true);
    setError(null); // Clear any previous errors
  };

  // Handle form cancel
  const handleFormCancel = () => {
    setShowForm(false);
    setEditingBookmark(null);
  };

  // Export bookmarks
  const handleExport = () => {
    const dataStr = JSON.stringify(bookmarks, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `link-shelf-export-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Import bookmarks
  const handleImport = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const importedBookmarks = JSON.parse(e.target.result);
        
        if (!Array.isArray(importedBookmarks)) {
          throw new Error('Invalid file format');
        }

        // Import each bookmark
        for (const bookmark of importedBookmarks) {
          try {
            await apiService.createBookmark(bookmark);
          } catch (err) {
            console.warn('Failed to import bookmark:', bookmark.name, err.message);
          }
        }

        loadBookmarks(searchTerm, selectedCategory);
        loadCategories();
        addToast('Bookmarks imported successfully', 'success');
      } catch (err) {
        setError('Failed to import bookmarks. Please check the file format.');
        addToast('Failed to import bookmarks', 'error');
      }
    };
    reader.readAsText(file);
    
    // Reset file input
    event.target.value = '';
  };

  // Download PDF functionality
  const handleDownloadPDF = () => {
    // Dynamically import jsPDF to avoid SSR issues
    import('jspdf').then((jsPDF) => {
      const doc = new jsPDF.default();
      
      // Add title
      doc.setFontSize(20);
      doc.text('Link Shelf - Bookmarks Report', 14, 20);
      
      // Add date
      doc.setFontSize(12);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
      
      // Table setup
      const tableStartY = 50;
      const rowHeight = 10;
      const colWidths = [60, 80, 40]; // Percentage widths
      const pageWidth = doc.internal.pageSize.width;
      const margin = 14;
      const usableWidth = pageWidth - (margin * 2);
      
      // Table headers
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.setFillColor(59, 130, 246);
      doc.setTextColor(255, 255, 255);
      
      // Draw header background
      const headerY = tableStartY;
      doc.rect(margin, headerY - 2, usableWidth, rowHeight, 'F');
      
      // Draw header text
      doc.text('Bookmark Name', margin + 5, headerY + 6);
      doc.text('URL', margin + (usableWidth * 0.3) + 5, headerY + 6);
      doc.text('Category', margin + (usableWidth * 0.7) + 5, headerY + 6);
      
      // Reset text color for data
      doc.setTextColor(0, 0, 0);
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      
      // Table data
      let currentY = tableStartY + rowHeight + 5;
      
      bookmarks.forEach((bookmark, index) => {
        // Check if we need a new page
        if (currentY > 270) {
          doc.addPage();
          currentY = 30;
          
          // Redraw headers on new page
          doc.setFont(undefined, 'bold');
          doc.setFontSize(12);
          doc.setFillColor(59, 130, 246);
          doc.setTextColor(255, 255, 255);
          doc.rect(margin, currentY - 2, usableWidth, rowHeight, 'F');
          doc.text('Bookmark Name', margin + 5, currentY + 6);
          doc.text('URL', margin + (usableWidth * 0.3) + 5, currentY + 6);
          doc.text('Category', margin + (usableWidth * 0.7) + 5, currentY + 6);
          
          // Reset for data
          doc.setTextColor(0, 0, 0);
          doc.setFont(undefined, 'normal');
          doc.setFontSize(10);
          currentY += rowHeight + 5;
        }
        
        // Draw row border
        doc.setDrawColor(200, 200, 200);
        doc.rect(margin, currentY - 2, usableWidth, rowHeight);
        
        // Bookmark Name
        const name = bookmark.name || 'N/A';
        const nameX = margin + 5;
        doc.text(name, nameX, currentY + 6);
        
        // URL (truncate if too long)
        const url = bookmark.url || 'N/A';
        const urlX = margin + (usableWidth * 0.3) + 5;
        const maxUrlWidth = usableWidth * 0.35;
        const truncatedUrl = url.length > 50 ? url.substring(0, 47) + '...' : url;
        doc.text(truncatedUrl, urlX, currentY + 6);
        
        // Category
        const category = bookmark.category || 'Uncategorized';
        const categoryX = margin + (usableWidth * 0.7) + 5;
        doc.text(category, categoryX, currentY + 6);
        
        currentY += rowHeight + 2;
      });
      
      // Save PDF
      doc.save(`link-shelf-bookmarks-${new Date().toISOString().split('T')[0]}.pdf`);
      addToast('PDF downloaded successfully', 'success');
    }).catch(err => {
      console.error('Error loading PDF library:', err);
      addToast('Failed to generate PDF', 'error');
    });
  };

  // Theme toggle functionality
  const handleThemeToggle = () => {
    const newTheme = !isDarkTheme;
    setIsDarkTheme(newTheme);
    
    const body = document.body;
    if (newTheme) {
      body.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
      addToast('Switched to dark theme', 'info');
    } else {
      body.classList.remove('dark-theme');
      localStorage.setItem('theme', 'light');
      addToast('Switched to light theme', 'info');
    }
  };

  // Initialize theme on component mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const isDark = savedTheme === 'dark';
    setIsDarkTheme(isDark);
    if (isDark) {
      document.body.classList.add('dark-theme');
    }
  }, []);

  return (
    <div className="bookmarks-page">
      <div className="toolbar">
        <div className="toolbar-left">
          <SearchBar
            onSearch={handleSearch}
            onClear={handleClearSearch}
            placeholder="Search bookmarks..."
          />
          <FilterDropdown
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
            isLoading={loading}
          />
        </div>
        
        <div className="toolbar-right">
          <button
            className="btn btn-secondary"
            onClick={handleThemeToggle}
            title="Toggle theme"
          >
            {isDarkTheme ? <FiSun size={16} /> : <FiMoon size={16} />}
            Theme
          </button>
          
          <button
            className="btn btn-secondary"
            onClick={handleDownloadPDF}
            title="Download PDF"
            disabled={loading || bookmarks.length === 0}
          >
            <FiFileText size={16} />
            PDF
          </button>
          
          <button
            className="btn btn-secondary"
            onClick={handleExport}
            title="Export bookmarks"
            disabled={loading || bookmarks.length === 0}
          >
            <FiDownload size={16} />
            Export
          </button>
          
          <label className="btn btn-secondary" title="Import bookmarks">
            <FiUpload size={16} />
            Import
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              style={{ display: 'none' }}
            />
          </label>
          
          <button
            className="btn btn-primary"
            onClick={handleAddNew}
          >
            <FiPlus size={16} />
            Add Bookmark
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="error-close">×</button>
        </div>
      )}

      <BookmarkList
        bookmarks={bookmarks}
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={handleCategoryChange}
        onEdit={handleEditBookmark}
        onDelete={handleDeleteBookmark}
        onAddNew={handleAddNew}
        isLoading={loading}
        searchTerm={searchTerm}
      />

      {showForm && (
        <BookmarkForm
          bookmark={editingBookmark}
          onSave={handleSaveBookmark}
          onCancel={handleFormCancel}
        />
      )}
    </div>
  );
};

// Auth pages component
const AuthPages = () => {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="auth-pages">
      <Navbar />
      <div className="auth-content">
        {isLogin ? (
          <Login onSwitchToRegister={() => setIsLogin(false)} />
        ) : (
          <Register onSwitchToLogin={() => setIsLogin(true)} />
        )}
      </div>
    </div>
  );
};

// Main App component
function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
          <div className="app">
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<AuthPages />} />
              <Route path="/register" element={<AuthPages />} />
              
              {/* Protected routes */}
              <Route path="/" element={
                <ProtectedRoute>
                  <Navbar />
                  <main className="app-main">
                    <Dashboard />
                  </main>
                </ProtectedRoute>
              } />
              
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Navbar />
                  <main className="app-main">
                    <Dashboard />
                  </main>
                </ProtectedRoute>
              } />
              
              <Route path="/bookmarks" element={
                <ProtectedRoute>
                  <Navbar />
                  <main className="app-main">
                    <BookmarksPage />
                  </main>
                </ProtectedRoute>
              } />
              
              <Route path="/bookmarks/new" element={
                <ProtectedRoute>
                  <Navbar />
                  <main className="app-main">
                    <BookmarksPage />
                  </main>
                </ProtectedRoute>
              } />
              
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Navbar />
                  <main className="app-main">
                    <Profile />
                  </main>
                </ProtectedRoute>
              } />
              
              {/* Catch all route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
