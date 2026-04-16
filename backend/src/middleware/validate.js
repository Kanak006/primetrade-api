const {validationResult} = require('express-validator');

/**
 * Runs after express-validator chains.
 * If there are validation errors, returns 400 with error details.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({
                                   field: e.path,
                                   message: e.msg,
                                 })),
    });
  }
  next();
};

module.exports = validate;