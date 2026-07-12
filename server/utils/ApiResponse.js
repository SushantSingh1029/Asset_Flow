class ApiResponse {
  constructor(statusCode, data, message = 'Success') {
    this.success = statusCode < 400;
    this.message = message;
    this.data = data || null;
    this.errors = null;
    
    // We don't need to return statusCode in the body itself if standard dictates success/message/data/errors
    // but we can keep it as a property if we need it for res.status() chaining, but typically Express handles that
  }
}

module.exports = ApiResponse;
