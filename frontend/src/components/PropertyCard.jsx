import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';

const PropertyCard = ({ property, onDeleteSuccess }) => {
  const { user } = useAuth();
  
  const isOwner = user && property.owner && (property.owner._id === user._id || property.owner === user._id);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this property listing permanently?')) {
      try {
        await api.delete(`/properties/${property._id}`);
        if (onDeleteSuccess) {
          onDeleteSuccess(property._id);
        }
      } catch (error) {
        alert(error.message || 'Failed to delete listing');
      }
    }
  };

  const formattedPrice = new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0
  }).format(property.price) + ' FCFA';

  // Fallback image URL
  const displayImage = property.imageUrls && property.imageUrls[0] 
    ? property.imageUrls[0] 
    : 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80';

  return (
    <div className="glass-panel property-card">
      <div className="property-card-image-container">
        <img 
          src={displayImage} 
          alt={property.title} 
          className="property-card-img"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80';
          }}
        />
        <div className="property-card-badge">
          {property.propertyType}
        </div>
      </div>
      
      <div className="property-card-content">
        <div className="property-card-price">{formattedPrice}</div>
        <h3 className="property-card-title">{property.title}</h3>
        <p className="property-card-desc">{property.description}</p>
        
        <div className="property-card-location">
          <span>{property.location.city}, {property.location.country}</span>
        </div>
        
        <div className="property-card-footer">
          <div className="property-card-owner">
            <img 
              src={property.owner?.avatar || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'} 
              alt="owner" 
              className="property-card-owner-img"
              onError={(e) => {
                e.target.src = 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png';
              }}
            />
            <span>{property.owner?.username || 'Owner'}</span>
          </div>

          <div className="property-card-actions">
            {isOwner ? (
              <>
                <Link to={`/edit-listing/${property._id}`} className="btn btn-secondary">
                  Edit
                </Link>
                <button onClick={handleDelete} className="btn btn-danger">
                  Delete
                </button>
              </>
            ) : (
              <Link to={`/properties/${property._id}`} className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                Details
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
