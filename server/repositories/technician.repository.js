const BaseRepository = require('../../core/BaseRepository');
const Technician = require('../../models/Technician');

class TechnicianRepository extends BaseRepository {
  constructor() {
    super(Technician);
  }
}

module.exports = new TechnicianRepository();
