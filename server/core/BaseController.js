const ResponseBuilder = require('../utils/responseBuilder');

class BaseController {
  constructor(service) {
    this.service = service;
    
    // Bind methods so they can be passed as route handlers directly
    this.create = this.create.bind(this);
    this.getById = this.getById.bind(this);
    this.update = this.update.bind(this);
    this.delete = this.delete.bind(this);
    this.getAll = this.getAll.bind(this);
  }

  async create(req, res) {
    try {
      const data = await this.service.create(req.body);
      return ResponseBuilder.success(res, 'Created successfully', data, null, 201);
    } catch (error) {
      return ResponseBuilder.error(res, 'Creation failed', error.message);
    }
  }

  async getById(req, res) {
    try {
      const data = await this.service.getById(req.params.id);
      return ResponseBuilder.success(res, 'Fetched successfully', data);
    } catch (error) {
      return ResponseBuilder.error(res, 'Fetch failed', error.message, 404);
    }
  }

  async update(req, res) {
    try {
      const data = await this.service.update(req.params.id, req.body);
      return ResponseBuilder.success(res, 'Updated successfully', data);
    } catch (error) {
      return ResponseBuilder.error(res, 'Update failed', error.message);
    }
  }

  async delete(req, res) {
    try {
      const data = await this.service.delete(req.params.id);
      return ResponseBuilder.success(res, 'Deleted successfully', data);
    } catch (error) {
      return ResponseBuilder.error(res, 'Delete failed', error.message);
    }
  }

  async getAll(req, res) {
    try {
      const { page = 1, limit = 10, ...filters } = req.query;
      // Optionally parse sorts from query here
      const result = await this.service.getAll(filters, { createdAt: -1 }, parseInt(page), parseInt(limit));
      return ResponseBuilder.success(res, 'Fetched successfully', result.data, result.meta);
    } catch (error) {
      return ResponseBuilder.error(res, 'Fetch failed', error.message);
    }
  }
}

module.exports = BaseController;
