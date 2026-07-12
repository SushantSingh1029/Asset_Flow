const BaseController = require('../core/BaseController');
const technicianService = require('../services/technician.service');
const ResponseBuilder = require('../utils/responseBuilder');
const { createTechnicianSchema } = require('../validators/maintenanceValidator');

class TechnicianController extends BaseController {
  constructor() {
    super(technicianService);
  }

  async create(req, res) {
    try {
      const { error, value } = createTechnicianSchema.validate(req.body, { abortEarly: false });
      if (error) return ResponseBuilder.error(res, 'Validation failed', error.details.map(err => err.message));
      
      const tech = await this.service.create(value);
      return ResponseBuilder.success(res, 'Technician created successfully', tech, null, 201);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }
}

module.exports = new TechnicianController();
