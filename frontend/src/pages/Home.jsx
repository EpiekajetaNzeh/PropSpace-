import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import PropertyCard from '../components/PropertyCard';
import FilterSidebar from '../components/FilterSidebar';

const Home = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    city: '',
    minPrice: '',
    maxPrice: '',
    type: '',
  });

  const fetchProperties = async (activeFilters = filters) => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = [];
      if (activeFilters.city) queryParams.push(`city=${encodeURIComponent(activeFilters.city)}`);
      if (activeFilters.minPrice) queryParams.push(`minPrice=${activeFilters.minPrice}`);
      if (activeFilters.maxPrice) queryParams.push(`maxPrice=${activeFilters.maxPrice}`);
      if (activeFilters.type) queryParams.push(`type=${activeFilters.type}`);

      const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
      const response = await api.get(`/properties${queryString}`);
      
      if (response.success) {
        setProperties(response.data);
      }
    } catch (err) {
      console.error('Failed to load listings:', err);
      setError(err.message || 'Unable to connect to the server. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  // Lifecycle Initialization: Runs network requests exactly once during mount
  useEffect(() => {
    let active = true;

    if (active) {
      fetchProperties(filters);
    }

    // Memory Cleanup/Tear-down on unmounting to prevent state updates if request resolves after unmount
    return () => {
      active = false;
    };
  }, [filters]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleDeleteSuccess = (deletedId) => {
    setProperties(prev => prev.filter(item => item._id !== deletedId));
  };

  return (
    <div>
      <div className="home-hero">
        <h1>Find Your <span>Dream Space</span></h1>
        <p>Discover premium apartments, houses, and studios listed across Cameroon — all in one place.</p>
      </div>

      <div className="properties-layout">
        <aside>
          <FilterSidebar onFilterChange={handleFilterChange} />
        </aside>

        <main>
          {loading ? (
            <div className="state-container">
              <div className="spinner"></div>
              <p className="state-title">Loading Listings...</p>
              <p className="state-subtitle">Searching the marketplace for available spaces.</p>
            </div>
          ) : error ? (
            <div className="glass-panel state-container" style={{ borderColor: 'rgba(239, 68, 68, 0.2)' }}>
              <h3 className="state-title" style={{ color: 'var(--color-danger)' }}>Network Error</h3>
              <p className="state-subtitle">{error}</p>
              <button 
                onClick={() => fetchProperties()} 
                className="btn btn-primary" 
                style={{ marginTop: '1rem' }}
              >
                Try Again
              </button>
            </div>
          ) : properties.length === 0 ? (
            <div className="glass-panel state-container">
              <h3 className="state-title">No Spaces Found</h3>
              <p className="state-subtitle">No properties matched your criteria. Try adjusting your filters or price range.</p>
              <button 
                onClick={() => handleFilterChange({ city: '', minPrice: '', maxPrice: '', type: '' })}
                className="btn btn-secondary" 
                style={{ marginTop: '1rem' }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>
                Showing {properties.length} available {properties.length === 1 ? 'property' : 'properties'}
              </p>
              <div className="properties-grid">
                {properties.map((property) => (
                  <PropertyCard 
                    key={property._id} 
                    property={property} 
                    onDeleteSuccess={handleDeleteSuccess} 
                  />
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Home;
