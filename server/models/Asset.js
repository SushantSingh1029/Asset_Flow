const mongoose = require('mongoose');
const assetStatuses = require('../constants/assetStatus');

const assetSchema = new mongoose.Schema(
  {
    assetId: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(assetStatuses),
      default: assetStatuses.AVAILABLE,
    },
    serialNumber: {
      type: String,
      trim: true,
    },
    purchaseDate: {
      type: Date,
    },
    purchaseCost: {
      type: Number,
      min: 0,
    },
    supplier: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    currentAllocation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Allocation',
      default: null,
    },
    warrantyExpiry: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

assetSchema.index({ assetId: 1 });
assetSchema.index({ status: 1 });
assetSchema.index({ category: 1 });
assetSchema.index({ department: 1 });

module.exports = mongoose.model('Asset', assetSchema);
