const Property = require('../models/Property');

// @desc    Create a property listing
// @route   POST /api/properties
// @access  Private
const createProperty = async (req, res) => {
  const { title, description, price, city, country, propertyType, imageUrls } = req.body;

  try {
    const property = await Property.create({
      title,
      description,
      price: Number(price),
      location: { city, country },
      propertyType,
      imageUrls,
      owner: req.user.id, // Set from auth middleware
    });

    res.status(201).json({
      success: true,
      data: property,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all properties (Public Feed with search/filter)
// @route   GET /api/properties
// @access  Public
const getProperties = async (req, res) => {
  try {
    const { city, minPrice, maxPrice, type } = req.query;
    const filter = {};

    // Filter by city (case-insensitive substring match)
    if (city && city.trim() !== '') {
      filter['location.city'] = { $regex: city.trim(), $options: 'i' };
    }

    // Filter by price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== '') {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && maxPrice !== '') {
        filter.price.$lte = Number(maxPrice);
      }
    }

    // Filter by propertyType
    if (type && ['Apartment', 'House', 'Studio'].includes(type)) {
      filter.propertyType = type;
    }

    const properties = await Property.find(filter)
      .populate('owner', 'username email avatar')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: properties.length,
      data: properties,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's private property listings
// @route   GET /api/properties/my-listings
// @access  Private
const getMyProperties = async (req, res) => {
  try {
    const properties = await Property.find({ owner: req.user.id })
      .populate('owner', 'username email avatar')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: properties.length,
      data: properties,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single property details
// @route   GET /api/properties/:id
// @access  Public
const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).populate('owner', 'username email avatar name phone');

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property listing not found',
      });
    }

    res.json({
      success: true,
      data: property,
    });
  } catch (error) {
    // If invalid ObjectId format
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Property listing not found',
      });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update property listing (Owner only)
// @route   PUT /api/properties/:id
// @access  Private
const updateProperty = async (req, res) => {
  const { title, description, price, city, country, propertyType, imageUrls } = req.body;

  try {
    let property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property listing not found',
      });
    }

    // Verify ownership: req.user.id must match property.owner
    if (property.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this listing',
      });
    }

    // Update fields
    property.title = title || property.title;
    property.description = description || property.description;
    property.price = price !== undefined ? Number(price) : property.price;
    property.location.city = city || property.location.city;
    property.location.country = country || property.location.country;
    property.propertyType = propertyType || property.propertyType;
    property.imageUrls = imageUrls || property.imageUrls;

    const updatedProperty = await property.save();

    res.json({
      success: true,
      data: updatedProperty,
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Property listing not found',
      });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete property listing (Owner only)
// @route   DELETE /api/properties/:id
// @access  Private
const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property listing not found',
      });
    }

    // Verify ownership: req.user.id must match property.owner
    if (property.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this listing',
      });
    }

    await property.deleteOne();

    res.json({
      success: true,
      message: 'Property listing removed successfully',
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Property listing not found',
      });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createProperty,
  getProperties,
  getMyProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
};
