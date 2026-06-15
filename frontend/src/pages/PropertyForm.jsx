import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const API_BASE = 'http://localhost:5000/api';

const PropertyForm = () => {
  const { id } = useParams();
  const isEditMode = !!id;

  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Cameroun');
  const [propertyType, setPropertyType] = useState('Apartment');

  // Unified images list: each item is { url: string, source: 'upload'|'url' }
  const [images, setImages] = useState([]);
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const [loading, setLoading] = useState(isEditMode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!isEditMode) return;

    const fetchProperty = async () => {
      try {
        const response = await api.get(`/properties/${id}`);
        if (response.success) {
          const prop = response.data;
          const ownerId = prop.owner?._id || prop.owner;
          if (ownerId && user && ownerId !== user._id) {
            navigate('/', { replace: true });
            return;
          }
          setTitle(prop.title);
          setDescription(prop.description);
          setPrice(prop.price);
          setCity(prop.location.city);
          setCountry(prop.location.country);
          setPropertyType(prop.propertyType);
          setImages((prop.imageUrls || []).map(url => ({ url, source: 'url' })));
        }
      } catch (err) {
        setSubmitError(err.message || 'Failed to load property details.');
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id, isEditMode, navigate, user]);

  // ─── File Upload Handler ───────────────────────────────────────────────────
  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setUploading(true);
    setUploadError('');

    const token = localStorage.getItem('propspace_token');
    const newImages = [];

    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        setUploadError(`"${file.name}" exceeds 5MB limit and was skipped.`);
        continue;
      }
      const formData = new FormData();
      formData.append('image', file);

      try {
        const res = await fetch(`${API_BASE}/upload`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
        const data = await res.json();
        if (data.success) {
          newImages.push({ url: data.url, source: 'upload' });
        } else {
          setUploadError(data.message || 'Upload failed for one file.');
        }
      } catch {
        setUploadError('Network error during upload. Please try again.');
      }
    }

    setImages(prev => [...prev, ...newImages]);
    setUploading(false);
    // Reset file input so same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ─── URL Add Handler ──────────────────────────────────────────────────────
  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\/.+/.test(trimmed)) {
      setUploadError('Image URL must start with http:// or https://');
      return;
    }
    setImages(prev => [...prev, { url: trimmed, source: 'url' }]);
    setUrlInput('');
    setUploadError('');
  };

  const handleRemoveImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  // ─── Form Validation ─────────────────────────────────────────────────────
  const validateForm = () => {
    const errors = {};
    if (!title || title.trim().length === 0) errors.title = 'Title is required';
    else if (title.trim().length > 100) errors.title = 'Title cannot exceed 100 characters';
    if (!description || description.trim().length === 0) errors.description = 'Description is required';
    if (price === '' || price === null || isNaN(price) || Number(price) < 0) errors.price = 'Price must be a positive number';
    if (!city || city.trim().length === 0) errors.city = 'City is required';
    if (!country || country.trim().length === 0) errors.country = 'Country is required';
    if (!propertyType) errors.propertyType = 'Property type is required';
    if (images.length === 0) errors.images = 'Add at least one image (upload or URL)';

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ─── Submit ───────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validateForm()) return;

    setIsSubmitting(true);
    const payload = {
      title: title.trim(),
      description: description.trim(),
      price: Number(price),
      city: city.trim(),
      country: country.trim(),
      propertyType,
      imageUrls: images.map(img => img.url),
    };

    try {
      if (isEditMode) {
        await api.put(`/properties/${id}`, payload);
      } else {
        await api.post('/properties', payload);
      }
      navigate('/my-listings');
    } catch (err) {
      if (err.errors) setFieldErrors(err.errors);
      else setSubmitError(err.message || 'Failed to save listing. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="state-container">
        <div className="spinner"></div>
        <p className="state-title">Loading listing details…</p>
      </div>
    );
  }

  return (
    <div className="glass-panel form-container">
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {isEditMode ? 'Edit Property Listing' : 'List New Property'}
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.4rem' }}>
          {isEditMode ? 'Update your listing details below.' : 'Fill in the details to publish your property.'}
        </p>
      </div>

      {submitError && (
        <div className="error-banner">
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Title */}
        <div className="form-group">
          <label className="form-label">Property Title</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. Modern Penthouse with Rooftop Access"
            value={title}
            onChange={e => { setTitle(e.target.value); if (fieldErrors.title) setFieldErrors(p => ({ ...p, title: '' })); }}
            disabled={isSubmitting}
          />
          {fieldErrors.title && <div className="form-error">{fieldErrors.title}</div>}
        </div>

        {/* Type + Price */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Property Type</label>
            <select
              className="form-input"
              value={propertyType}
              onChange={e => setPropertyType(e.target.value)}
              disabled={isSubmitting}
              style={{ cursor: 'pointer' }}
            >
              <option value="Apartment">Apartment</option>
              <option value="House">House</option>
              <option value="Studio">Studio</option>
            </select>
            {fieldErrors.propertyType && <div className="form-error">{fieldErrors.propertyType}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Price (FCFA / night)</label>
            <input
              type="number"
              className="form-input"
              placeholder="e.g. 50000"
              min="0"
              value={price}
              onChange={e => { setPrice(e.target.value); if (fieldErrors.price) setFieldErrors(p => ({ ...p, price: '' })); }}
              disabled={isSubmitting}
            />
            {fieldErrors.price && <div className="form-error">{fieldErrors.price}</div>}
          </div>
        </div>

        {/* City + Country */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">City</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Douala"
              value={city}
              onChange={e => { setCity(e.target.value); if (fieldErrors.city) setFieldErrors(p => ({ ...p, city: '' })); }}
              disabled={isSubmitting}
            />
            {fieldErrors.city && <div className="form-error">{fieldErrors.city}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Country</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Cameroun"
              value={country}
              onChange={e => { setCountry(e.target.value); if (fieldErrors.country) setFieldErrors(p => ({ ...p, country: '' })); }}
              disabled={isSubmitting}
            />
            {fieldErrors.country && <div className="form-error">{fieldErrors.country}</div>}
          </div>
        </div>

        {/* Description */}
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            className="form-input"
            rows="5"
            placeholder="Describe key features, amenities, surroundings, and what makes this space special…"
            value={description}
            onChange={e => { setDescription(e.target.value); if (fieldErrors.description) setFieldErrors(p => ({ ...p, description: '' })); }}
            disabled={isSubmitting}
            style={{ resize: 'vertical' }}
          />
          {fieldErrors.description && <div className="form-error">{fieldErrors.description}</div>}
        </div>

        {/* ─── IMAGES ─────────────────────────────────── */}
        <div className="form-group">
          <label className="form-label">Property Images</label>

          {/* Drop zone / file picker */}
          <div className="image-upload-area" onClick={() => fileInputRef.current?.click()}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
              multiple
              onChange={handleFileChange}
              onClick={e => e.stopPropagation()}
              disabled={isSubmitting || uploading}
              style={{ display: 'none' }}
            />
            <div className="image-upload-text">Click to upload from your device</div>
            <div className="image-upload-hint">JPG, PNG, GIF, WebP — max 5 MB each</div>
          </div>

          {/* Upload progress indicator */}
          {uploading && (
            <div className="upload-progress" style={{ marginTop: '0.6rem' }}>
              <div className="upload-spinner"></div>
              <span>Uploading image…</span>
            </div>
          )}

          {/* Upload / URL error */}
          {uploadError && (
            <div className="form-error" style={{ marginTop: '0.4rem' }}>{uploadError}</div>
          )}

          {/* OR: Enter URL manually */}
          <div className="divider-text">or add image URL</div>

          <div className="image-url-row">
            <input
              type="text"
              className="form-input"
              placeholder="https://images.unsplash.com/…  (optional)"
              value={urlInput}
              onChange={e => { setUrlInput(e.target.value); setUploadError(''); }}
              disabled={isSubmitting}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddUrl(); } }}
              style={{ flexGrow: 1 }}
            />
            <button
              type="button"
              className="btn btn-accent"
              onClick={handleAddUrl}
              disabled={isSubmitting || !urlInput.trim()}
              style={{ whiteSpace: 'nowrap', padding: '0.72rem 1rem' }}
            >
              Add URL
            </button>
          </div>

          {/* Images Preview Grid */}
          {images.length > 0 && (
            <div className="image-preview-grid" style={{ marginTop: '1rem' }}>
              {images.map((img, idx) => (
                <div key={idx} className="image-preview-item">
                  <img
                    src={img.url}
                    alt={`preview ${idx + 1}`}
                    className="image-preview-thumbnail"
                    onError={e => { e.target.style.opacity = '0.3'; }}
                  />
                  <button
                    type="button"
                    className="image-preview-remove"
                    onClick={() => handleRemoveImage(idx)}
                    title="Remove image"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          {fieldErrors.images && <div className="form-error" style={{ marginTop: '0.5rem' }}>{fieldErrors.images}</div>}
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
          <button
            type="submit"
            className="btn btn-primary"
            style={{ flexGrow: 1 }}
            disabled={isSubmitting || uploading}
          >
            {isSubmitting ? 'Saving…' : isEditMode ? 'Update Listing' : 'Publish Property'}
          </button>
          <button
            type="button"
            onClick={() => navigate(isEditMode ? '/my-listings' : '/')}
            className="btn btn-secondary"
            disabled={isSubmitting}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default PropertyForm;
