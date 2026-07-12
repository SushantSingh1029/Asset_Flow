class ResponseBuilder {
  static success(res, message = 'Success', data = null, meta = null, statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      meta,
      errors: null
    });
  }

  static error(res, message = 'An error occurred', errors = null, statusCode = 400) {
    return res.status(statusCode).json({
      success: false,
      message,
      data: null,
      meta: null,
      errors
    });
  }
}

module.exports = ResponseBuilder;
