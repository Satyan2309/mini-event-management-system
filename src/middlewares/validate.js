const { body, param, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
  }
  next();
};

const validateCreateEvent = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('date').isISO8601().withMessage('Date must be a valid ISO 8601 date').custom(val => {
    if (new Date(val) <= new Date()) throw new Error('Event date must be in the future');
    return true;
  }),
  body('total_capacity').isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  body('description').optional().isString(),
  handleValidation
];

const validateCreateBooking = [
  body('user_id').isInt({ min: 1 }).withMessage('Valid user_id is required'),
  body('event_id').isInt({ min: 1 }).withMessage('Valid event_id is required'),
  handleValidation
];

const validateUserIdParam = [
  param('id').isInt({ min: 1 }).withMessage('Valid user id is required'),
  handleValidation
];

const validateAttendance = [
  param('id').isInt({ min: 1 }).withMessage('Valid event id is required'),
  body('code').trim().notEmpty().withMessage('Booking code is required'),
  handleValidation
];

module.exports = {
  validateCreateEvent,
  validateCreateBooking,
  validateUserIdParam,
  validateAttendance
};
