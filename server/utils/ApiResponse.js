class ApiResponse {
  constructor(statusCode, data, message = 'Success', meta = null) {
    this.success = statusCode < 400;
    this.message = message;
    this.data = data || null;
    this.meta = meta;
    this.errors = null;
  }
}

module.exports = ApiResponse;
