const BaseRepository = require('../../core/BaseRepository');
const AuditAssignment = require('../../models/AuditAssignment');

class AuditAssignmentRepository extends BaseRepository {
  constructor() {
    super(AuditAssignment);
  }
}

module.exports = new AuditAssignmentRepository();
