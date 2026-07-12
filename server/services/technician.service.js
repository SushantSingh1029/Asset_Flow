const BaseService = require('../../core/BaseService');
const technicianRepository = require('../../repositories/technician.repository');

class TechnicianService extends BaseService {
  constructor() {
    super(technicianRepository);
  }

  async getAll(filters = {}, sort = { currentWorkload: -1 }, page = 1, limit = 10, populate = ['user']) {
    return await super.getAll(filters, sort, page, limit, populate);
  }
}

module.exports = new TechnicianService();
