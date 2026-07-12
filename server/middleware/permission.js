const ApiError = require('../utils/ApiError');
// This is a placeholder for more advanced permission logic if required
// E.g., matching req.user.role against a matrix of permissions

const requirePermission = (permission) => {
  return (req, res, next) => {
    // For now, in a simple RBAC, we might map permissions to roles directly.
    // Example: ADMIN has all permissions.
    if (req.user.role === 'ADMIN') {
      return next();
    }
    
    // Future implementation: fetch role from DB and check permissions array
    
    return next(new ApiError(403, `Permission ${permission} is required`));
  };
};

module.exports = requirePermission;
