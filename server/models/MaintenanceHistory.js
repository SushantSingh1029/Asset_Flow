const mongoose = require('mongoose');

const maintenanceHistorySchema = new mongoose.Schema({
  maintenanceRequest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MaintenanceRequest',
    required: true,
    index: true
  },
  workOrder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WorkOrder'
  },
  action: {
    type: String,
    required: true
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  previousState: {
    type: String
  },
  currentState: {
    type: String,
    required: true
  },
  remarks: {
    type: String
  }
}, {
  timestamps: true
});

const MaintenanceHistory = mongoose.model('MaintenanceHistory', maintenanceHistorySchema);
module.exports = MaintenanceHistory;
