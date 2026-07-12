const ApiError = require('../utils/ApiError');

const validate = (schema) => {
  return (req, res, next) => {
    // Skeleton for validation
    // DO NOT IMPLEMENT FULL LOGIC FOR PHASE 1
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      const errorMessage = error.details.map((details) => details.message).join(', ');
      return next(new ApiError(400, errorMessage));
    }
    next();
  };
};

module.exports = validate;
