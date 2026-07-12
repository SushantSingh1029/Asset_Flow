const WorkflowRegistry = require('./WorkflowRegistry');
const WorkflowTransition = require('./WorkflowTransition');
const ALLOCATION_STATUS = require('../../constants/allocationStatus');
const TRANSFER_STATUS = require('../../constants/transferStatus');
const ASSET_STATUS = require('../../constants/assetStatus');
const Asset = require('../../models/Asset');
const AssetHistory = require('../../models/AssetHistory');

// ALLOCATION WORKFLOW
WorkflowRegistry.register('ALLOCATION', {
  states: Object.values(ALLOCATION_STATUS),
  transitions: [
    new WorkflowTransition('APPROVE_DEPT', [ALLOCATION_STATUS.REQUESTED], ALLOCATION_STATUS.DEPT_APPROVED),
    
    new WorkflowTransition('APPROVE_MANAGER', [ALLOCATION_STATUS.DEPT_APPROVED], ALLOCATION_STATUS.ALLOCATED, {
      guards: [
        async (ctx) => {
          const asset = await Asset.findById(ctx.entity.asset);
          return asset.status === ASSET_STATUS.AVAILABLE;
        }
      ],
      beforeHooks: [
        async (ctx, session) => {
          // Mutate the Asset in the same transaction
          const asset = await Asset.findById(ctx.entity.asset).session(session);
          ctx.oldAsset = JSON.parse(JSON.stringify(asset));
          
          asset.status = ASSET_STATUS.ALLOCATED;
          asset.currentHolder = ctx.entity.allocatedTo;
          await asset.save({ session });
        }
      ],
      afterHooks: [
        async (ctx, session) => {
          await AssetHistory.create([{
            asset: ctx.entity.asset,
            action: 'STATUS_CHANGED',
            performedBy: ctx.userId,
            previousValue: ctx.oldAsset,
            newValue: await Asset.findById(ctx.entity.asset).session(session),
            remarks: 'Asset allocated'
          }], { session });
        }
      ]
    }),

    new WorkflowTransition('REJECT', [ALLOCATION_STATUS.REQUESTED, ALLOCATION_STATUS.DEPT_APPROVED], ALLOCATION_STATUS.REJECTED),
    
    new WorkflowTransition('REQUEST_RETURN', [ALLOCATION_STATUS.ALLOCATED], ALLOCATION_STATUS.RETURN_REQUESTED),
    
    new WorkflowTransition('APPROVE_RETURN', [ALLOCATION_STATUS.RETURN_REQUESTED, ALLOCATION_STATUS.ALLOCATED], ALLOCATION_STATUS.RETURNED, {
      beforeHooks: [
        async (ctx, session) => {
          const asset = await Asset.findById(ctx.entity.asset).session(session);
          ctx.oldAsset = JSON.parse(JSON.stringify(asset));
          
          asset.status = ASSET_STATUS.AVAILABLE;
          asset.currentHolder = undefined;
          if (ctx.conditionUpdate) asset.condition = ctx.conditionUpdate;
          await asset.save({ session });
        }
      ],
      afterHooks: [
        async (ctx, session) => {
          await AssetHistory.create([{
            asset: ctx.entity.asset,
            action: 'STATUS_CHANGED',
            performedBy: ctx.userId,
            previousValue: ctx.oldAsset,
            newValue: await Asset.findById(ctx.entity.asset).session(session),
            remarks: 'Asset returned'
          }], { session });
        }
      ]
    })
  ]
});

// TRANSFER WORKFLOW
WorkflowRegistry.register('TRANSFER', {
  states: Object.values(TRANSFER_STATUS),
  transitions: [
    new WorkflowTransition('APPROVE', [TRANSFER_STATUS.REQUESTED], TRANSFER_STATUS.TRANSFERRED, {
      guards: [
        async (ctx) => {
          const asset = await Asset.findById(ctx.entity.asset);
          return asset.status === ASSET_STATUS.ALLOCATED && asset.currentHolder.toString() === ctx.entity.fromUser.toString();
        }
      ],
      beforeHooks: [
        async (ctx, session) => {
          const asset = await Asset.findById(ctx.entity.asset).session(session);
          ctx.oldAsset = JSON.parse(JSON.stringify(asset));
          
          asset.currentHolder = ctx.entity.toUser;
          await asset.save({ session });
        }
      ],
      afterHooks: [
        async (ctx, session) => {
          await AssetHistory.create([{
            asset: ctx.entity.asset,
            action: 'TRANSFERRED',
            performedBy: ctx.userId,
            previousValue: ctx.oldAsset,
            newValue: await Asset.findById(ctx.entity.asset).session(session),
            remarks: 'Asset transferred'
          }], { session });
        }
      ]
    }),
    new WorkflowTransition('REJECT', [TRANSFER_STATUS.REQUESTED], TRANSFER_STATUS.REJECTED)
  ]
});

module.exports = true;
