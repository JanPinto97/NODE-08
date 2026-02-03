const { check, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.validateRole = [
  check('name')
    .notEmpty().withMessage('Name is required')
    .isString().withMessage('Name must be a string')
    .isLength({ min: 3 }).withMessage('Name must be at least 3 characters long'),
  
  check('description')
    .optional()
    .isString().withMessage('Description must be a string'),

  check('permissions')
    .optional()
    .isArray().withMessage('Permissions must be an array of IDs'),
    // No validem l'existència aquí, com demanat, només format.
  
  validate
];

exports.validateRoleUpdate = [
  check('name')
    .optional()
    .isString().withMessage('Name must be a string')
    .isLength({ min: 3 }).withMessage('Name must be at least 3 characters long'),

  check('description')
    .optional()
    .isString().withMessage('Description must be a string'),
  
  validate
];
