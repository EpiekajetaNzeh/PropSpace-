import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api';

const PropertyDetails = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    const fetchPropertyDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get(`/properties/${id}`);
        if (response.success) {
          setProperty(response.data);
        }
      } catch (err) {
        console.error('Error fetching property details:', err);
        setError(err.message || 'Property listing not found or server is unreachable.');
      } finally {
        setLoading(false);
      }
    };

    fetchPropertyDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="state-container">
        <div className="spinner"></div>
        <p className="state-title">Fetching property details...</p>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="glass-panel state-container" style={{ borderColor: 'rgba(239, 68, 68, 0.2)' }}>
        <h3 className="state-title">Listing Not Found</h3>
        <p className="state-subtitle">{error || 'The property listing you are trying to view does not exist or has been deleted.'}</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
          Back to Listings
        </Link>
      </div>
    );
  }

  const formattedPrice = new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0
  }).format(property.price) + ' FCFA';

  const images = property.imageUrls && property.imageUrls.length > 0
    ? property.imageUrls
    : ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'];

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/" className="btn btn-secondary" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}>
          ← Back to Marketplace
        </Link>
      </div>

      <div className="property-details-container">
        {/* Gallery Panel */}
        <div className="gallery-container">
          <img 
            src={images[activeImageIdx]} 
            alt={property.title} 
            className="gallery-main"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80';
            }}
          />
          
          {images.length > 1 && (
            <div className="gallery-thumbs">
              {images.map((imgUrl, index) => (
                <img
                  key={index}
                  src={imgUrl}
                  alt={`thumbnail ${index + 1}`}
                  className={`gallery-thumb ${index === activeImageIdx ? 'active' : ''}`}
                  onClick={() => setActiveImageIdx(index)}
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80';
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Info Panel */}
        <div className="glass-panel info-panel">
          <div className="info-meta">
            <span className="info-type">{property.propertyType}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {property.location.city}, {property.location.country}
            </span>
          </div>

          <h1 className="info-title">{property.title}</h1>
          
          <div className="info-price" style={{ margin: '1rem 0 1.5rem 0' }}>
            {formattedPrice} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 400 }}>/ night</span>
          </div>

          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem' }}>About this space</h3>
          <p className="info-desc">{property.description}</p>

          {/* Owner contact card */}
          <div className="owner-card">
            <div className="owner-title">Listed By</div>
            <div className="owner-info">
              <img 
                src={property.owner?.avatar || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'} 
                alt={property.owner?.username} 
                className="owner-avatar"
                onError={(e) => {
                  e.target.src = 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png';
                }}
              />
              <div className="owner-details">
                <h4>{property.owner?.name || property.owner?.username || 'Private Member'}</h4>
                <p>Member since {new Date(property.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="owner-contact">
              <div>
                <strong>Email:</strong> <a href={`mailto:${property.owner?.email}`} style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>{property.owner?.email}</a>
              </div>
              {property.owner?.phone && (
                <div>
                  <strong>Phone:</strong> <span style={{ color: 'var(--text-primary)' }}>{property.owner.phone}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;
