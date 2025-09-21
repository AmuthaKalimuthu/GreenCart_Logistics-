const { body, param, query, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }))
    });
  }
  next();
};

// Auth validation rules
const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  handleValidationErrors
];

const validateRegister = [
  body('username')
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  handleValidationErrors
];

// Driver validation rules
const validateDriver = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Driver name must be between 1 and 50 characters'),
  body('shiftHours')
    .isInt({ min: 0, max: 24 })
    .withMessage('Shift hours must be between 0 and 24'),
  body('pastWeekHours')
    .isArray({ min: 7, max: 7 })
    .withMessage('Past week hours must contain exactly 7 values'),
  body('pastWeekHours.*')
    .isInt({ min: 0, max: 24 })
    .withMessage('Each hour value must be between 0 and 24'),
  handleValidationErrors
];

// Route validation rules
const validateRoute = [
  body('routeId')
    .isInt({ min: 1 })
    .withMessage('Route ID must be a positive integer'),
  body('distanceKm')
    .isFloat({ min: 0 })
    .withMessage('Distance must be a positive number'),
  body('trafficLevel')
    .isIn(['Low', 'Medium', 'High'])
    .withMessage('Traffic level must be Low, Medium, or High'),
  body('baseTimeMinutes')
    .isInt({ min: 0 })
    .withMessage('Base time must be a non-negative integer'),
  handleValidationErrors
];

// Order validation rules
const validateOrder = [
  body('orderId')
    .isInt({ min: 1 })
    .withMessage('Order ID must be a positive integer'),
  body('valueRs')
    .isFloat({ min: 0 })
    .withMessage('Order value must be a positive number'),
  body('routeId')
    .isInt({ min: 1 })
    .withMessage('Route ID must be a positive integer'),
  body('deliveryTimeMinutes')
    .isInt({ min: 0 })
    .withMessage('Delivery time must be a non-negative integer'),
  handleValidationErrors
];

// Simulation validation rules
const validateSimulation = [
  body('availableDrivers')
    .isInt({ min: 1 })
    .withMessage('Available drivers must be at least 1'),
  body('routeStartTime')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Route start time must be in HH:MM format'),
  body('maxHoursPerDriver')
    .isInt({ min: 1, max: 24 })
    .withMessage('Max hours per driver must be between 1 and 24'),
  handleValidationErrors
];

// ID parameter validation
const validateObjectId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format'),
  handleValidationErrors
];

// Pagination validation
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  handleValidationErrors
];

module.exports = {
  validateLogin,
  validateRegister,
  validateDriver,
  validateRoute,
  validateOrder,
  validateSimulation,
  validateObjectId,
  validatePagination,
  handleValidationErrors
};
