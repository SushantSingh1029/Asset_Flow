const BaseService = require('../../core/BaseService');
const bookingResourceRepository = require('../../repositories/bookingResource.repository');

class BookingResourceService extends BaseService {
  constructor() {
    super(bookingResourceRepository);
  }

  // Extend base getAll to handle custom search easily if needed, but BaseService might just pass filters.
  async getAll(filters = {}, sort = { createdAt: -1 }, page = 1, limit = 10, populate = []) {
    const { search, ...restFilters } = filters;
    const query = { ...restFilters };
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }
    
    return await super.getAll(query, sort, page, limit, populate);
  }
}

module.exports = new BookingResourceService();
