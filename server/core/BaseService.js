class BaseService {
  constructor(repository) {
    this.repository = repository;
  }

  async create(data, session = null) {
    return await this.repository.create(data, session);
  }

  async getById(id, populate = [], session = null) {
    const doc = await this.repository.findById(id, populate, session);
    if (!doc) throw new Error(`${this.repository.model.modelName} not found`);
    return doc;
  }

  async update(id, data, session = null, populate = []) {
    const doc = await this.repository.update(id, data, session, populate);
    if (!doc) throw new Error(`${this.repository.model.modelName} not found`);
    return doc;
  }

  async delete(id, session = null) {
    const doc = await this.repository.delete(id, session);
    if (!doc) throw new Error(`${this.repository.model.modelName} not found`);
    return doc;
  }

  async getAll(filters = {}, sort = { createdAt: -1 }, page = 1, limit = 10, populate = []) {
    return await this.repository.findAndPaginate(filters, sort, page, limit, populate);
  }
}

module.exports = BaseService;
