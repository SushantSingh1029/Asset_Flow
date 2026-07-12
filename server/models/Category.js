const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    assetPrefix: {
      type: String,
      trim: true,
      uppercase: true,
    },
    depreciationYears: {
      type: Number,
      default: 0,
    },
    parentCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index automatically created for `name` since it's unique
categorySchema.index({ parentCategory: 1 }); // Keeping this as it's not unique

module.exports = mongoose.model('Category', categorySchema);
