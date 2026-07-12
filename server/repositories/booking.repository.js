const BaseRepository = require('../../core/BaseRepository');
const Booking = require('../../models/Booking');

class BookingRepository extends BaseRepository {
  constructor() {
    super(Booking);
  }
}

module.exports = new BookingRepository();
