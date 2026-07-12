const BaseService = require('../../core/BaseService');
const auditCampaignRepository = require('../../repositories/auditCampaign.repository');
const auditAssignmentRepository = require('../../repositories/auditAssignment.repository');
const auditItemRepository = require('../../repositories/auditItem.repository');
const Asset = require('../../models/Asset');
const WorkflowEngine = require('../../core/workflow/WorkflowEngine');
const WorkflowRegistry = require('../../core/workflow/WorkflowRegistry');
const EventDispatcher = require('../../core/events/EventDispatcher');
const AUDIT_STATUS = require('../../constants/auditStatus');

const engine = new WorkflowEngine(WorkflowRegistry);

class AuditWorkflowService extends BaseService {
  constructor() {
    super(auditCampaignRepository);
  }

  async createCampaign(title, description, department, startDate, endDate, creatorId) {
    // Determine assets to audit
    const query = { status: { $in: ['AVAILABLE', 'IN_USE', 'MAINTENANCE'] } };
    if (department) query.department = department;

    const assets = await Asset.find(query);

    const campaign = await auditCampaignRepository.create({
      title,
      description,
      department,
      createdBy: creatorId,
      startDate,
      endDate,
      totalAssets: assets.length,
      status: AUDIT_STATUS.CREATED
    });

    // Create AuditItems
    const auditItems = assets.map(asset => ({
      campaign: campaign._id,
      asset: asset._id,
      expectedLocation: asset.location
    }));

    if (auditItems.length > 0) {
      await require('../../models/AuditItem').insertMany(auditItems);
    }

    // Trigger history explicitly
    EventDispatcher.dispatch('WORKFLOW_AUDIT_STATE_CHANGED', {
      transitionName: 'CREATE',
      entity: campaign,
      oldState: null,
      newState: AUDIT_STATUS.CREATED,
      metadata: { userId: creatorId }
    });

    return campaign;
  }

  async assignCampaign(campaignId, auditorId, assignerId) {
    const campaign = await auditCampaignRepository.findById(campaignId);
    if (!campaign) throw new Error('Campaign not found');

    // Create Assignment
    await auditAssignmentRepository.create({
      campaign: campaign._id,
      auditor: auditorId,
      department: campaign.department
    });

    return await engine.executeTransition('AUDIT', campaign, 'ASSIGN', { userId: assignerId });
  }

  async startAudit(campaignId, userId) {
    const campaign = await auditCampaignRepository.findById(campaignId);
    return await engine.executeTransition('AUDIT', campaign, 'START', { userId });
  }

  async verifyItem(campaignId, assetId, auditorId, status, condition, remarks, photoEvidence = []) {
    const campaign = await auditCampaignRepository.findById(campaignId);
    if (campaign.status !== AUDIT_STATUS.IN_PROGRESS) {
      throw new Error('Verification only allowed while IN_PROGRESS');
    }

    const item = await auditItemRepository.findOne({ campaign: campaignId, asset: assetId });
    if (!item) throw new Error('Asset not part of this campaign');

    if (item.verificationStatus !== 'PENDING') {
      throw new Error('Asset has already been verified in this campaign');
    }

    item.verificationStatus = status;
    item.condition = condition;
    item.remarks = remarks;
    item.auditor = auditorId;
    item.photoEvidence = photoEvidence;
    item.verificationTime = new Date();
    await item.save();

    // Update Campaign Progress
    campaign.verifiedAssets = (campaign.verifiedAssets || 0) + (status === 'VERIFIED' ? 1 : 0);
    campaign.missingAssets = (campaign.missingAssets || 0) + (status === 'MISSING' ? 1 : 0);
    campaign.damagedAssets = (campaign.damagedAssets || 0) + (status === 'DAMAGED' ? 1 : 0);
    campaign.misplacedAssets = (campaign.misplacedAssets || 0) + (status === 'MISPLACED' ? 1 : 0);
    await campaign.save();

    // Dispatch Event for individual asset side-effects (e.g. changing global asset status)
    const asset = await Asset.findById(assetId);
    EventDispatcher.dispatch('AUDIT_ITEM_VERIFIED', { auditItem: item, asset, status, remarks, userId: auditorId });

    return item;
  }

  async completeCampaign(campaignId, userId) {
    const campaign = await auditCampaignRepository.findById(campaignId);
    return await engine.executeTransition('AUDIT', campaign, 'COMPLETE', { userId });
  }

  async closeCampaign(campaignId, userId) {
    const campaign = await auditCampaignRepository.findById(campaignId);
    return await engine.executeTransition('AUDIT', campaign, 'CLOSE', { userId });
  }
}

module.exports = new AuditWorkflowService();
