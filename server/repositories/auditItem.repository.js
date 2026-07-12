const BaseRepository = require('../../core/BaseRepository');
const AuditItem = require('../../models/AuditItem');

class AuditItemRepository extends BaseRepository {
  constructor() {
    super(AuditItem);
  }
}

module.exports = new AuditItemRepository();
