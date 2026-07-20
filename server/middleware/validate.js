const { validationResult } = require('express-validator');

// Runs after express-validator chains; returns 400 with all messages if any rule failed.
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors
        .array()
        .map((e) => e.msg)
        .join(', '),
      errors: errors.array(),
    });
  }
  next();
};

module.exports = validate;
