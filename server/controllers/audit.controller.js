const BaseController = require('../core/BaseController');
const auditWorkflow = require('../services/workflows/auditWorkflow');
const reportService = require('../services/reports/reportGeneration.service');
const ResponseBuilder = require('../utils/responseBuilder');
const { createCampaignSchema, assignAuditorSchema, verifyItemSchema } = require('../validators/auditValidator');

class AuditController extends BaseController {
  constructor() {
    super(auditWorkflow);
  }

  async createCampaign(req, res) {
    try {
      const { error, value } = createCampaignSchema.validate(req.body, { abortEarly: false });
      if (error) return ResponseBuilder.error(res, 'Validation failed', error.details.map(err => err.message));
      
      const { title, description, department, startDate, endDate } = value;
      const campaign = await this.service.createCampaign(title, description, department, startDate, endDate, req.user._id);
      
      return ResponseBuilder.success(res, 'Campaign created successfully', campaign, null, 201);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }

  async assign(req, res) {
    try {
      const { error, value } = assignAuditorSchema.validate(req.body, { abortEarly: false });
      if (error) return ResponseBuilder.error(res, 'Validation failed', error.details.map(err => err.message));

      const campaign = await this.service.assignCampaign(req.params.id, value.auditorId, req.user._id);
      return ResponseBuilder.success(res, 'Auditor assigned', campaign);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }

  async transition(req, res) {
    try {
      const { action } = req.body;
      let result;
      if (action === 'START') {
        result = await this.service.startAudit(req.params.id, req.user._id);
      } else if (action === 'COMPLETE') {
        result = await this.service.completeCampaign(req.params.id, req.user._id);
      } else if (action === 'CLOSE') {
        result = await this.service.closeCampaign(req.params.id, req.user._id);
      } else {
        throw new Error('Invalid action');
      }
      return ResponseBuilder.success(res, `Campaign ${action.toLowerCase()}ed`, result);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }

  async verifyItem(req, res) {
    try {
      const { error, value } = verifyItemSchema.validate(req.body, { abortEarly: false });
      if (error) return ResponseBuilder.error(res, 'Validation failed', error.details.map(err => err.message));

      const item = await this.service.verifyItem(
        req.params.id,
        value.assetId,
        req.user._id,
        value.status,
        value.condition,
        value.remarks,
        value.photoEvidence
      );
      
      return ResponseBuilder.success(res, 'Asset verified', item);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }

  async getItems(req, res) {
    try {
      const items = await require('../repositories/auditItem.repository').getAll({ campaign: req.params.id }, {}, 1, 1000, ['asset', 'auditor']);
      return ResponseBuilder.success(res, 'Items retrieved', items);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 500);
    }
  }

  async generatePDF(req, res) {
    try {
      await reportService.generateCampaignPDF(req.params.id, res);
    } catch (error) {
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: 'Failed to generate PDF' });
      }
    }
  }

  async generateExcel(req, res) {
    try {
      await reportService.generateCampaignExcel(req.params.id, res);
    } catch (error) {
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: 'Failed to generate Excel' });
      }
    }
  }
}

module.exports = new AuditController();
