const { check, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.validatePermission = [
  check('name')
    .notEmpty().withMessage('Name is required')
    .isString().withMessage('Name must be a string')
    .matches(/^[a-z0-9]+:[a-z0-9]+$/).withMessage('Name format must be context:action (e.g. tasks:read)'),
  
  check('description')
    .notEmpty().withMessage('Description is required')
    .isString().withMessage('Description must be a string'),

  check('category')
    .notEmpty().withMessage('Category is required')
    .isString().withMessage('Category must be a string'),
  
  validate
];

exports.validatePermissionUpdate = [
  check('description')
    .optional()
    .isString().withMessage('Description must be a string'),
  
  validate
];
