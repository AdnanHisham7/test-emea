const { validationResult } = require('express-validator');

/**
 * Checks express-validator results and returns a 400 JSON response if any rule failed.
 */
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const list = errors.array();
    return res.status(400).json({
      message: list[0].msg,
      errors: list.map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  return next();
}

module.exports = { handleValidationErrors };
