const express = require('express');
const router = express.Router();
const {
  createProperty,
  getProperties,
  getMyProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
} = require('../controllers/propertyController');
const { protect } = require('../middleware/auth');
const { validateProperty } = require('../middleware/validator');

router.route('/')
  .post(protect, validateProperty, createProperty)
  .get(getProperties);

router.route('/my-listings')
  .get(protect, getMyProperties);

router.route('/:id')
  .get(getPropertyById)
  .put(protect, validateProperty, updateProperty)
  .delete(protect, deleteProperty);

module.exports = router;
