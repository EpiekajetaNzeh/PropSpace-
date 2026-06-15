import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        PropSpace
      </Link>
      
      <ul className="nav-links">
        <li>
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            Browse Properties
          </NavLink>
        </li>
        
        {user ? (
          <>
            <li>
              <NavLink to="/my-listings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                My Listings
              </NavLink>
            </li>
            <li>
              <NavLink to="/create-listing" className={({ isActive }) => `nav-link nav-link-btn ${isActive ? 'active' : ''}`}>
                + Create Listing
              </NavLink>
            </li>
            <li>
              <NavLink to="/profile" className="nav-link nav-profile">
                <img 
                  src={user.avatar || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'} 
                  alt="avatar" 
                  className="nav-avatar"
                />
                <span>{user.name || user.username}</span>
              </NavLink>
            </li>
            <li>
              <button 
                onClick={handleLogout} 
                className="btn btn-secondary" 
                style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}
              >
                Logout
              </button>
            </li>
          </>
        ) : (
          <>
            <li>
              <NavLink to="/login" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Login
              </NavLink>
            </li>
            <li>
              <NavLink to="/register" className={({ isActive }) => `nav-link nav-link-btn ${isActive ? 'active' : ''}`}>
                Sign Up
              </NavLink>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
