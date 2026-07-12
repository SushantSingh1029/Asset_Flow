const mongoose = require('mongoose');
const assetStatuses = require('../constants/assetStatus');
const assetConditions = require('../constants/assetCondition');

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
    serialNumber: {
      type: String,
      trim: true,
      unique: true,
      sparse: true
    },
    barcode: {
      type: String,
      trim: true,
    },
    qrCode: {
      type: String, // Path or base64
    },
    manufacturer: {
      type: String,
      trim: true,
    },
    vendor: {
      type: String,
      trim: true,
    },
    modelNumber: {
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
    currentValue: {
      type: Number,
      min: 0,
    },
    warrantyExpiry: {
      type: Date,
    },
    location: {
      type: String,
      trim: true,
    },
    currentHolder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    condition: {
      type: String,
      enum: Object.values(assetConditions),
      default: assetConditions.GOOD,
    },
    status: {
      type: String,
      enum: Object.values(assetStatuses),
      default: assetStatuses.AVAILABLE,
    },
    images: [{
      type: String,
    }],
    documents: [{
      type: String,
    }],
    remarks: {
      type: String,
      trim: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for age in days
assetSchema.virtual('ageInDays').get(function() {
  if (!this.purchaseDate) return 0;
  return Math.floor((Date.now() - this.purchaseDate.getTime()) / (1000 * 60 * 60 * 24));
});

// Virtual for days until warranty expires
assetSchema.virtual('daysToWarrantyExpiry').get(function() {
  if (!this.warrantyExpiry) return 0;
  return Math.floor((this.warrantyExpiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
});

module.exports = mongoose.model('Asset', assetSchema);
