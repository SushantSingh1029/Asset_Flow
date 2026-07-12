const BaseRepository = require('../../core/BaseRepository');
const BookingResource = require('../../models/BookingResource');

class BookingResourceRepository extends BaseRepository {
  constructor() {
    super(BookingResource);
  }
}

module.exports = new BookingResourceRepository();
