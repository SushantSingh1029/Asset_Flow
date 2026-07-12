const { PAGINATION } = require('../config/constants');

const getPaginationOptions = (req) => {
  const page = parseInt(req.query.page, 10) || PAGINATION.DEFAULT_PAGE;
  let limit = parseInt(req.query.limit, 10) || PAGINATION.DEFAULT_LIMIT;
  
  if (limit > PAGINATION.MAX_LIMIT) {
    limit = PAGINATION.MAX_LIMIT;
  }
  
  const skip = (page - 1) * limit;
  
  return { page, limit, skip };
};

const getPaginationResult = (page, limit, totalDocuments) => {
  const totalPages = Math.ceil(totalDocuments / limit);
  return {
    currentPage: page,
    totalPages,
    totalDocuments,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1
  };
};

module.exports = {
  getPaginationOptions,
  getPaginationResult
};
