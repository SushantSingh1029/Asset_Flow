module.exports = {
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100
  },
  TOKEN: {
    ACCESS_EXPIRY: process.env.JWT_EXPIRES_IN || '15m',
    REFRESH_EXPIRY: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  UPLOAD: {
    MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp']
  }
};
