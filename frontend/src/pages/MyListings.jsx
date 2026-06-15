import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import PropertyCard from '../components/PropertyCard';

const MyListings = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMyProperties = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/properties/my-listings');
      if (response.success) {
        setProperties(response.data);
      }
    } catch (err) {
      console.error('Failed to load user listings:', err);
      setError(err.message || 'Unable to retrieve your listings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    if (active) {
      fetchMyProperties();
    }
    return () => {
      active = false;
    };
  }, []);

  const handleDeleteSuccess = (deletedId) => {
    setProperties(prev => prev.filter(item => item._id !== deletedId));
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">My Listings</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your listed properties and marketplace portfolio.</p>
        </div>
        <Link to="/create-listing" className="btn btn-primary">
          + Add New Property
        </Link>
      </div>

      {loading ? (
        <div className="state-container">
          <div className="spinner"></div>
          <p className="state-title">Loading your listings...</p>
        </div>
      ) : error ? (
        <div className="glass-panel state-container" style={{ borderColor: 'rgba(239, 68, 68, 0.2)' }}>
          <h3 className="state-title" style={{ color: 'var(--color-danger)' }}>Error Loading Listings</h3>
          <p className="state-subtitle">{error}</p>
          <button onClick={fetchMyProperties} className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Try Again
          </button>
        </div>
      ) : properties.length === 0 ? (
        <div className="glass-panel state-container">
          <h3 className="state-title">No Properties Listed Yet</h3>
          <p className="state-subtitle">You have not created any listings. Start showcasing your properties to find renters or buyers.</p>
          <Link to="/create-listing" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
            Create Your First Listing
          </Link>
        </div>
      ) : (
        <div className="properties-grid" style={{ marginTop: '1.5rem' }}>
          {properties.map((property) => (
            <PropertyCard 
              key={property._id} 
              property={property} 
              onDeleteSuccess={handleDeleteSuccess} 
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyListings;
