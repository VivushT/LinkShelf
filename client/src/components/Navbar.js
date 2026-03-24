import React from 'react';
import { FiHome, FiBookOpen, FiLogOut, FiUser } from 'react-icons/fi';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <Link to="/" className="brand-link">
            <span className="logo">📚</span>
            <span className="brand-text">Link Shelf</span>
          </Link>
        </div>

        {isAuthenticated && !isAuthPage && (
          <div className="navbar-menu">
            <Link to="/dashboard" className="nav-link">
              <FiHome size={18} />
              <span>Dashboard</span>
            </Link>
            
            <Link to="/bookmarks" className="nav-link">
              <FiBookOpen size={18} />
              <span>My Bookmarks</span>
            </Link>

            {/* <button className="btn btn-primary" onClick={() => navigate('/bookmarks/new')}>
              <FiPlus size={16} />
              Add Bookmark
            </button> */}
          </div>
        )}

        {isAuthenticated && !isAuthPage && (
          <div className="navbar-user">
            <div className="user-menu">
              <button className="user-avatar-btn">
                <FiUser size={20} />
                <span className="user-name">
                  {user?.firstName || user?.username || 'User'}
                </span>
              </button>
              
              <div className="user-dropdown">
                <Link to="/profile" className="dropdown-item">
                  <FiUser size={16} />
                  Profile
                </Link>
                <button onClick={handleLogout} className="dropdown-item logout">
                  <FiLogOut size={16} />
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}

        {!isAuthenticated && !isAuthPage && (
          <div className="navbar-auth">
            <Link to="/login" className="btn btn-secondary">
              Sign In
            </Link>
            <Link to="/register" className="btn btn-primary">
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
