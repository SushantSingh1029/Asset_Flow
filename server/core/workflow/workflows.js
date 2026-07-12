const WorkflowRegistry = require('./WorkflowRegistry');
const WorkflowTransition = require('./WorkflowTransition');
const ALLOCATION_STATUS = require('../../constants/allocationStatus');
const TRANSFER_STATUS = require('../../constants/transferStatus');
const ASSET_STATUS = require('../../constants/assetStatus');
const BOOKING_STATUS = require('../../constants/bookingStatus');
const MAINTENANCE_STATUS = require('../../constants/maintenanceStatus');
const AUDIT_STATUS = require('../../constants/auditStatus');
const Asset = require('../../models/Asset');
const AssetHistory = require('../../models/AssetHistory');
const Booking = require('../../models/Booking');
const BookingResource = require('../../models/BookingResource');
const WorkOrder = require('../../models/WorkOrder');
const AuditCampaign = require('../../models/AuditCampaign');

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

// BOOKING WORKFLOW
WorkflowRegistry.register('BOOKING', {
  states: Object.values(BOOKING_STATUS),
  transitions: [
    new WorkflowTransition('APPROVE', [BOOKING_STATUS.REQUESTED, BOOKING_STATUS.PENDING_APPROVAL], BOOKING_STATUS.APPROVED, {
      guards: [
        async (ctx) => {
          // Guard against Overlapping Bookings
          const { entity: booking } = ctx;
          const overlapping = await Booking.findOne({
            resource: booking.resource,
            status: { $in: [BOOKING_STATUS.APPROVED, BOOKING_STATUS.CHECKED_IN] },
            _id: { $ne: booking._id },
            $or: [
              { startTime: { $lt: booking.endTime }, endTime: { $gt: booking.startTime } }
            ]
          });
          if (overlapping) {
            throw new Error('Resource is already booked during this time period');
          }
          return true;
        }
      ]
    }),
    new WorkflowTransition('REJECT', [BOOKING_STATUS.REQUESTED, BOOKING_STATUS.PENDING_APPROVAL], BOOKING_STATUS.REJECTED),
    new WorkflowTransition('CHECK_IN', [BOOKING_STATUS.APPROVED], BOOKING_STATUS.CHECKED_IN),
    new WorkflowTransition('CHECK_OUT', [BOOKING_STATUS.CHECKED_IN], BOOKING_STATUS.CHECKED_OUT),
    new WorkflowTransition('COMPLETE', [BOOKING_STATUS.CHECKED_OUT], BOOKING_STATUS.COMPLETED),
    new WorkflowTransition('CANCEL', [BOOKING_STATUS.REQUESTED, BOOKING_STATUS.PENDING_APPROVAL, BOOKING_STATUS.APPROVED], BOOKING_STATUS.CANCELLED),
    new WorkflowTransition('EXPIRE', Object.values(BOOKING_STATUS).filter(s => s !== BOOKING_STATUS.COMPLETED && s !== BOOKING_STATUS.CANCELLED && s !== BOOKING_STATUS.REJECTED), BOOKING_STATUS.EXPIRED)
  ]
});

// MAINTENANCE WORKFLOW
WorkflowRegistry.register('MAINTENANCE', {
  states: Object.values(MAINTENANCE_STATUS),
  transitions: [
    new WorkflowTransition('APPROVE', [MAINTENANCE_STATUS.REQUESTED], MAINTENANCE_STATUS.APPROVED),
    new WorkflowTransition('REJECT', [MAINTENANCE_STATUS.REQUESTED], MAINTENANCE_STATUS.REJECTED),
    new WorkflowTransition('CREATE_WORK_ORDER', [MAINTENANCE_STATUS.APPROVED], MAINTENANCE_STATUS.WORK_ORDER_CREATED),
    new WorkflowTransition('ASSIGN_TECHNICIAN', [MAINTENANCE_STATUS.WORK_ORDER_CREATED, MAINTENANCE_STATUS.TECHNICIAN_ASSIGNED], MAINTENANCE_STATUS.TECHNICIAN_ASSIGNED),
    new WorkflowTransition('START_WORK', [MAINTENANCE_STATUS.TECHNICIAN_ASSIGNED, MAINTENANCE_STATUS.WAITING_PARTS], MAINTENANCE_STATUS.IN_PROGRESS),
    new WorkflowTransition('WAIT_PARTS', [MAINTENANCE_STATUS.IN_PROGRESS], MAINTENANCE_STATUS.WAITING_PARTS),
    new WorkflowTransition('QUALITY_CHECK', [MAINTENANCE_STATUS.IN_PROGRESS], MAINTENANCE_STATUS.QUALITY_CHECK),
    new WorkflowTransition('COMPLETE', [MAINTENANCE_STATUS.QUALITY_CHECK, MAINTENANCE_STATUS.IN_PROGRESS], MAINTENANCE_STATUS.COMPLETED, {
      guards: [
        async (ctx) => {
          const { entity: workOrder } = ctx;
          if (workOrder.actualCost === 0 && workOrder.actualHours === 0) {
            // Light guard for demonstration, forcing at least some logged values
            console.warn('Completing WorkOrder with zero cost and hours');
          }
          return true;
        }
      ]
    }),
    new WorkflowTransition('CLOSE', [MAINTENANCE_STATUS.COMPLETED], MAINTENANCE_STATUS.CLOSED),
    new WorkflowTransition('CANCEL', [MAINTENANCE_STATUS.REQUESTED, MAINTENANCE_STATUS.APPROVED, MAINTENANCE_STATUS.WORK_ORDER_CREATED, MAINTENANCE_STATUS.TECHNICIAN_ASSIGNED, MAINTENANCE_STATUS.IN_PROGRESS, MAINTENANCE_STATUS.WAITING_PARTS], MAINTENANCE_STATUS.CANCELLED)
  ]
});

// AUDIT WORKFLOW
WorkflowRegistry.register('AUDIT', {
  states: Object.values(AUDIT_STATUS),
  transitions: [
    new WorkflowTransition('ASSIGN', [AUDIT_STATUS.CREATED], AUDIT_STATUS.ASSIGNED),
    new WorkflowTransition('START', [AUDIT_STATUS.ASSIGNED], AUDIT_STATUS.IN_PROGRESS),
    new WorkflowTransition('REVIEW', [AUDIT_STATUS.IN_PROGRESS], AUDIT_STATUS.UNDER_REVIEW),
    new WorkflowTransition('COMPLETE', [AUDIT_STATUS.UNDER_REVIEW, AUDIT_STATUS.IN_PROGRESS], AUDIT_STATUS.COMPLETED, {
      guards: [
        async (ctx) => {
          // Guard: Cannot complete unless progress is 100% (or some explicit override)
          const { entity: campaign } = ctx;
          if (campaign.progress < 100) {
            throw new Error(`Cannot complete campaign: Progress is only ${campaign.progress}%`);
          }
          return true;
        }
      ]
    }),
    new WorkflowTransition('CLOSE', [AUDIT_STATUS.COMPLETED], AUDIT_STATUS.CLOSED)
  ]
});

module.exports = true;
