const validateRegister = (req, res, next) => {
  const { username, email, password } = req.body;
  const errors = {};

  if (!username || username.trim().length < 3) {
    errors.username = 'Username must be at least 3 characters long';
  }
  if (!email || !/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
    errors.email = 'Please provide a valid email address';
  }
  if (!password || password.length < 6) {
    errors.password = 'Password must be at least 6 characters long';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }
  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = {};

  if (!email) {
    errors.email = 'Email is required';
  }
  if (!password) {
    errors.password = 'Password is required';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }
  next();
};

const validateProfile = (req, res, next) => {
  const { name, phone, avatar } = req.body;
  const errors = {};

  if (phone && !/^\+?[0-9\s-]{7,15}$/.test(phone.trim())) {
    errors.phone = 'Please enter a valid phone number (7-15 digits)';
  }
  if (avatar && !/^https?:\/\/.+/.test(avatar.trim())) {
    errors.avatar = 'Avatar link must be a valid URL starting with http:// or https://';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }
  next();
};

const validatePasswordChange = (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const errors = {};

  if (!currentPassword) {
    errors.currentPassword = 'Current password is required';
  }
  if (!newPassword || newPassword.length < 6) {
    errors.newPassword = 'New password must be at least 6 characters long';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }
  next();
};

const validateProperty = (req, res, next) => {
  const { title, description, price, city, country, propertyType, imageUrls } = req.body;
  const errors = {};

  if (!title || title.trim().length === 0) {
    errors.title = 'Title is required';
  } else if (title.trim().length > 100) {
    errors.title = 'Title cannot exceed 100 characters';
  }

  if (!description || description.trim().length === 0) {
    errors.description = 'Description is required';
  }

  if (price === undefined || price === null || isNaN(price) || Number(price) < 0) {
    errors.price = 'Price must be a positive number';
  }

  if (!city || city.trim().length === 0) {
    errors.city = 'City is required';
  }

  if (!country || country.trim().length === 0) {
    errors.country = 'Country is required';
  }

  if (!propertyType || !['Apartment', 'House', 'Studio'].includes(propertyType)) {
    errors.propertyType = 'Property type must be Apartment, House, or Studio';
  }

  if (!imageUrls || !Array.isArray(imageUrls) || imageUrls.length === 0) {
    errors.imageUrls = 'At least one image URL is required';
  } else {
    const invalidUrls = imageUrls.filter(url => !/^https?:\/\/.+/.test(url.trim()));
    if (invalidUrls.length > 0) {
      errors.imageUrls = 'All image URLs must start with http:// or https://';
    }
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }
  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateProfile,
  validatePasswordChange,
  validateProperty,
};
