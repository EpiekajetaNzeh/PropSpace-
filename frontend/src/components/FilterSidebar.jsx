import React, { useState } from 'react';

const FilterSidebar = ({ onFilterChange }) => {
  const [city, setCity] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [type, setType] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onFilterChange({
      city,
      minPrice,
      maxPrice,
      type,
    });
  };

  const handleReset = () => {
    setCity('');
    setMinPrice('');
    setMaxPrice('');
    setType('');
    onFilterChange({
      city: '',
      minPrice: '',
      maxPrice: '',
      type: '',
    });
  };

  return (
    <div className="glass-panel filter-sidebar">
      <h3 className="filter-title">Filter Properties</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Location (City)</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. Yaoundé"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Property Type</label>
          <select
            className="form-input"
            value={type}
            onChange={(e) => setType(e.target.value)}
            style={{ cursor: 'pointer' }}
          >
            <option value="">All Types</option>
            <option value="Apartment">Apartment</option>
            <option value="House">House</option>
            <option value="Studio">Studio</option>
          </select>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Min Price (FCFA)</label>
          <input
            type="number"
            className="form-input"
            placeholder="0"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Max Price (FCFA)</label>
          <input
            type="number"
            className="form-input"
            placeholder="No limit"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
          <button type="submit" className="btn btn-primary" style={{ flexGrow: 1, padding: '0.5rem' }}>
            Apply
          </button>
          <button type="button" onClick={handleReset} className="btn btn-secondary" style={{ flexGrow: 1, padding: '0.5rem' }}>
            Reset
          </button>
        </div>
      </form>
    </div>
  );
};

export default FilterSidebar;
