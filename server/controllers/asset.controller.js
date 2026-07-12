const assetService = require('../services/asset.service');
const { createAssetSchema, updateAssetSchema } = require('../validators/assetValidator');
const ResponseBuilder = require('../utils/responseBuilder');

class AssetController {
  async create(req, res) {
    try {
      const { error, value } = createAssetSchema.validate(req.body, { abortEarly: false });
      if (error) {
        return ResponseBuilder.error(res, 'Validation failed', error.details.map(err => err.message));
      }

      const asset = await assetService.createAsset(value, req.user._id);
      return ResponseBuilder.success(res, 'Asset created successfully', asset, null, 201);
    } catch (error) {
      return ResponseBuilder.error(res, 'Failed to create asset', error.message, 500);
    }
  }

  async getAll(req, res) {
    try {
      const { page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'desc', status, category, department, condition, warrantyExpiring } = req.query;
      
      const filters = {};
      if (status) filters.status = status;
      if (category) filters.category = category;
      if (department) filters.department = department;
      if (condition) filters.condition = condition;
      
      if (search) {
        filters.$or = [
          { name: { $regex: search, $options: 'i' } },
          { assetId: { $regex: search, $options: 'i' } },
          { serialNumber: { $regex: search, $options: 'i' } }
        ];
      }

      if (warrantyExpiring === 'true') {
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
        filters.warrantyExpiry = { $gte: new Date(), $lte: thirtyDaysFromNow };
      }

      const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
      
      const result = await assetService.getAssets(filters, sort, parseInt(page), parseInt(limit));
      
      return ResponseBuilder.success(res, 'Assets retrieved successfully', result.data, result.meta);
    } catch (error) {
      return ResponseBuilder.error(res, 'Failed to retrieve assets', error.message, 500);
    }
  }

  async getById(req, res) {
    try {
      const asset = await assetService.getAssetById(req.params.id);
      return ResponseBuilder.success(res, 'Asset retrieved successfully', asset);
    } catch (error) {
      return ResponseBuilder.error(res, 'Asset not found', error.message, 404);
    }
  }

  async update(req, res) {
    try {
      const { error, value } = updateAssetSchema.validate(req.body, { abortEarly: false });
      if (error) {
        return ResponseBuilder.error(res, 'Validation failed', error.details.map(err => err.message));
      }

      const asset = await assetService.updateAsset(req.params.id, value, req.user._id);
      return ResponseBuilder.success(res, 'Asset updated successfully', asset);
    } catch (error) {
      return ResponseBuilder.error(res, 'Failed to update asset', error.message, 500);
    }
  }

  async delete(req, res) {
    try {
      await assetService.deleteAsset(req.params.id, req.user._id);
      return ResponseBuilder.success(res, 'Asset deleted successfully');
    } catch (error) {
      return ResponseBuilder.error(res, 'Failed to delete asset', error.message, 500);
    }
  }

  async uploadImages(req, res) {
    try {
      if (!req.files || req.files.length === 0) {
        return ResponseBuilder.error(res, 'No images uploaded');
      }
      const imagePaths = req.files.map(file => `/uploads/${file.filename}`);
      
      const asset = await assetService.updateAsset(req.params.id, { $push: { images: { $each: imagePaths } } }, req.user._id);
      
      return ResponseBuilder.success(res, 'Images uploaded successfully', asset);
    } catch (error) {
      return ResponseBuilder.error(res, 'Upload failed', error.message, 500);
    }
  }

  async uploadDocuments(req, res) {
    try {
      if (!req.files || req.files.length === 0) {
        return ResponseBuilder.error(res, 'No documents uploaded');
      }
      const docPaths = req.files.map(file => `/uploads/${file.filename}`);
      
      const asset = await assetService.updateAsset(req.params.id, { $push: { documents: { $each: docPaths } } }, req.user._id);
      
      return ResponseBuilder.success(res, 'Documents uploaded successfully', asset);
    } catch (error) {
      return ResponseBuilder.error(res, 'Upload failed', error.message, 500);
    }
  }

  async import(req, res) {
    try {
      if (!req.file) {
        return ResponseBuilder.error(res, 'No file uploaded');
      }
      const result = await assetService.importAssets(req.file, req.user._id);
      return ResponseBuilder.success(res, 'Import processed successfully', result);
    } catch (error) {
      return ResponseBuilder.error(res, 'Import failed', error.message, 500);
    }
  }

  async export(req, res) {
    try {
      const { format = 'csv', status, category, department } = req.query;
      const filters = {};
      if (status) filters.status = status;
      if (category) filters.category = category;
      if (department) filters.department = department;

      const buffer = await assetService.exportAssets(filters, format);
      
      if (format === 'csv') {
        res.header('Content-Type', 'text/csv');
        res.attachment('assets_export.csv');
      } else if (format === 'xlsx') {
        res.header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.attachment('assets_export.xlsx');
      }
      
      return res.send(buffer); // Special case for file export
    } catch (error) {
      return ResponseBuilder.error(res, 'Export failed', error.message, 500);
    }
  }
}

module.exports = new AssetController();
