import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user, updateProfile, updatePassword } = useAuth();

  // Profile data states
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFieldErrors, setProfileFieldErrors] = useState({});

  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleAvatarFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size exceeds 5MB limit.');
      return;
    }

    setUploading(true);
    setUploadError('');

    const token = localStorage.getItem('propspace_token');
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setAvatar(data.url);
      } else {
        setUploadError(data.message || 'Upload failed.');
      }
    } catch (err) {
      setUploadError('Network error during upload. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  // Password change states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordFieldErrors, setPasswordFieldErrors] = useState({});

  const validateProfileForm = () => {
    const errors = {};
    if (phone && !/^\+?[0-9\s-]{7,15}$/.test(phone.trim())) {
      errors.phone = 'Please enter a valid phone number (7-15 digits)';
    }
    setProfileFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSuccess(false);
    setProfileError('');
    
    if (!validateProfileForm()) return;

    setProfileSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        avatar: avatar.trim(),
      });
      setProfileSuccess(true);
    } catch (err) {
      console.error('Profile update error:', err);
      setProfileError(err.message || 'Failed to update profile details.');
    } finally {
      setProfileSaving(false);
    }
  };

  const validatePasswordForm = () => {
    const errors = {};
    if (!currentPassword) {
      errors.currentPassword = 'Current password is required';
    }
    if (!newPassword || newPassword.length < 6) {
      errors.newPassword = 'New password must be at least 6 characters long';
    }
    if (newPassword !== confirmNewPassword) {
      errors.confirmNewPassword = 'New passwords do not match';
    }
    setPasswordFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordSuccess(false);
    setPasswordError('');

    if (!validatePasswordForm()) return;

    setPasswordSaving(true);
    try {
      await updatePassword(currentPassword, newPassword);
      setPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      console.error('Password update error:', err);
      setPasswordError(err.message || 'Password update failed. Make sure your old password is correct.');
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div>
      <header style={{ marginBottom: '2rem' }}>
        <h1 className="section-title">Account Settings</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Manage your profile metrics and account security adjustments.</p>
      </header>

      <div className="profile-grid">
        {/* Profile Details Card */}
        <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>Personal Profile</h2>
          
          {profileSuccess && (
            <div className="success-banner">
              <span>✓</span>
              <span>Profile updated successfully!</span>
            </div>
          )}

          {profileError && (
            <div className="error-banner">
              <span>{profileError}</span>
            </div>
          )}

          <div className="avatar-preview-container">
            <div className="avatar-upload-zone" onClick={() => fileInputRef.current?.click()}>
              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={handleAvatarFileChange} 
                onClick={e => e.stopPropagation()}
                disabled={profileSaving || uploading}
                style={{ display: 'none' }}
              />
              <img 
                src={avatar || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'} 
                alt="avatar upload" 
                className="avatar-upload-img"
                onError={(e) => {
                  e.target.src = 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png';
                }}
              />
              <div className="avatar-upload-overlay">
                <span>Upload</span>
              </div>
            </div>
            
            <div className="avatar-preview-details">
              <span style={{ fontWeight: 600, fontSize: '1.05rem' }}>{user?.username}</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{user?.email}</span>
              {uploading && <span style={{ fontSize: '0.85rem', color: 'var(--color-primary)', display: 'block', marginTop: '0.2rem' }}>Uploading...</span>}
              {uploadError && <span style={{ fontSize: '0.85rem', color: 'var(--color-danger)', display: 'block', marginTop: '0.2rem' }}>{uploadError}</span>}
            </div>
          </div>

          <form onSubmit={handleProfileSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={profileSaving}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contact Phone Number</label>
              <input
                type="text"
                className="form-input"
                placeholder="+237 670 000 000"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (profileFieldErrors.phone) setProfileFieldErrors(prev => ({ ...prev, phone: '' }));
                }}
                disabled={profileSaving}
              />
              {profileFieldErrors.phone && <div className="form-error">{profileFieldErrors.phone}</div>}
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', marginTop: '1rem' }}
              disabled={profileSaving}
            >
              {profileSaving ? 'Saving profile...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Password Adjustment Card */}
        <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>Security Adjustments</h2>

          {passwordSuccess && (
            <div className="success-banner">
              <span>✓</span>
              <span>Password changed successfully!</span>
            </div>
          )}

          {passwordError && (
            <div className="error-banner">
              <span>{passwordError}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="Verify your old password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  if (passwordFieldErrors.currentPassword) setPasswordFieldErrors(prev => ({ ...prev, currentPassword: '' }));
                }}
                disabled={passwordSaving}
              />
              {passwordFieldErrors.currentPassword && <div className="form-error">{passwordFieldErrors.currentPassword}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="At least 6 characters"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (passwordFieldErrors.newPassword) setPasswordFieldErrors(prev => ({ ...prev, newPassword: '' }));
                }}
                disabled={passwordSaving}
              />
              {passwordFieldErrors.newPassword && <div className="form-error">{passwordFieldErrors.newPassword}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="Repeat new password"
                value={confirmNewPassword}
                onChange={(e) => {
                  setConfirmNewPassword(e.target.value);
                  if (passwordFieldErrors.confirmNewPassword) setPasswordFieldErrors(prev => ({ ...prev, confirmNewPassword: '' }));
                }}
                disabled={passwordSaving}
              />
              {passwordFieldErrors.confirmNewPassword && <div className="form-error">{passwordFieldErrors.confirmNewPassword}</div>}
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', marginTop: '1rem' }}
              disabled={passwordSaving}
            >
              {passwordSaving ? 'Updating password...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
