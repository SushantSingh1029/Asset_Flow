const assetRepository = require('../repositories/asset.repository');
const assetHistoryService = require('./assetHistory.service');
const Category = require('../models/Category');
const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');
const QRCode = require('qrcode');
const { Parser } = require('json2csv');
const xlsx = require('xlsx');

class AssetService {
  async generateAssetId(categoryId) {
    const category = await Category.findById(categoryId);
    if (!category) throw new Error('Category not found');
    const prefix = category.assetPrefix || 'AST';
    
    // Find last asset in this category to increment ID
    // We import Asset model directly just for this specific query to avoid circular deps in repo if needed
    const Asset = require('../models/Asset'); 
    const lastAsset = await Asset.findOne({ category: categoryId }).sort({ createdAt: -1 });
    
    let nextNum = 1;
    if (lastAsset && lastAsset.assetId.startsWith(prefix)) {
      const parts = lastAsset.assetId.split('-');
      if (parts.length > 1) {
        const lastNum = parseInt(parts[1], 10);
        if (!isNaN(lastNum)) nextNum = lastNum + 1;
      }
    }
    
    return `${prefix}-${nextNum.toString().padStart(5, '0')}`;
  }

  async createAsset(assetData, userId) {
    // 1. Generate Asset ID
    const assetIdString = await this.generateAssetId(assetData.category);
    assetData.assetId = assetIdString;
    assetData.createdBy = userId;

    // 2. Generate QR Code
    try {
      const qrDataUrl = await QRCode.toDataURL(assetIdString);
      assetData.qrCode = qrDataUrl;
    } catch (err) {
      console.error('QR Generation Error', err);
    }

    // 3. Save Asset
    const asset = await assetRepository.create(assetData);

    // 4. Log History
    await assetHistoryService.logAction(asset._id, 'CREATED', userId, null, asset, 'Asset registered in system');

    // 5. Activity Log
    await ActivityLog.create({
      user: userId,
      action: 'CREATE',
      entity: 'Asset',
      entityId: asset._id,
      details: `Created new asset: ${asset.name} (${asset.assetId})`
    });

    // 6. Notification (Optional based on rules)
    await Notification.create({
      user: userId,
      title: 'Asset Created',
      message: `Asset ${asset.assetId} has been successfully registered.`,
      type: 'SYSTEM'
    });

    return asset;
  }

  async getAssets(filters, sort, page, limit) {
    return await assetRepository.findAndPaginate(filters, sort, page, limit);
  }

  async getAssetById(id) {
    const asset = await assetRepository.findById(id);
    if (!asset) throw new Error('Asset not found');
    return asset;
  }

  async updateAsset(id, updateData, userId) {
    const oldAsset = await assetRepository.findById(id);
    if (!oldAsset) throw new Error('Asset not found');

    updateData.updatedBy = userId;
    const newAsset = await assetRepository.update(id, updateData);

    // Track status change specifically or general update
    let action = 'UPDATED';
    let remarks = 'Asset details updated';
    if (oldAsset.status !== newAsset.status) {
      action = 'STATUS_CHANGED';
      remarks = `Status changed from ${oldAsset.status} to ${newAsset.status}`;
    }

    await assetHistoryService.logAction(id, action, userId, oldAsset, newAsset, remarks);

    await ActivityLog.create({
      user: userId,
      action: 'UPDATE',
      entity: 'Asset',
      entityId: id,
      details: `Updated asset: ${newAsset.assetId}`
    });

    return newAsset;
  }

  async deleteAsset(id, userId) {
    const asset = await assetRepository.softDelete(id, userId);
    if (!asset) throw new Error('Asset not found');

    await assetHistoryService.logAction(id, 'DELETED', userId, asset, null, 'Asset deleted');

    await ActivityLog.create({
      user: userId,
      action: 'DELETE',
      entity: 'Asset',
      entityId: id,
      details: `Deleted asset: ${asset.assetId}`
    });

    return asset;
  }

  async exportAssets(filters, format = 'csv') {
    // Get all matching assets without pagination
    const result = await assetRepository.findAndPaginate(filters, { createdAt: -1 }, 1, 10000);
    const data = result.data.map(a => ({
      AssetID: a.assetId,
      Name: a.name,
      Category: a.category?.name || '',
      Department: a.department?.name || '',
      Status: a.status,
      Condition: a.condition,
      Location: a.location,
      SerialNumber: a.serialNumber,
      PurchaseCost: a.purchaseCost,
      PurchaseDate: a.purchaseDate ? a.purchaseDate.toISOString().split('T')[0] : ''
    }));

    if (format === 'csv') {
      const parser = new Parser();
      return parser.parse(data);
    } else if (format === 'xlsx') {
      const ws = xlsx.utils.json_to_sheet(data);
      const wb = xlsx.utils.book_new();
      xlsx.utils.book_append_sheet(wb, ws, "Assets");
      return xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });
    }
    throw new Error('Unsupported export format');
  }

  async importAssets(file, userId) {
    let rows = [];
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      // Parse CSV
      const fs = require('fs');
      const csv = require('csv-parser');
      rows = await new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(file.path)
          .pipe(csv())
          .on('data', (data) => results.push(data))
          .on('end', () => resolve(results))
          .on('error', (err) => reject(err));
      });
    } else {
      // Parse XLSX
      const wb = xlsx.readFile(file.path);
      const wsname = wb.SheetNames[0];
      rows = xlsx.utils.sheet_to_json(wb.Sheets[wsname]);
    }

    const report = { total: rows.length, success: 0, failed: 0, errors: [] };
    
    // In a real scenario we'd do insertMany or loop. We'll loop to handle QR generation & history per row safely
    for (let i = 0; i < rows.length; i++) {
      try {
        const row = rows[i];
        
        // Very basic validation / transformation
        // Assumes row has Name, Category (ID), Department (ID)
        if (!row.Name || !row.Category || !row.Department) {
          throw new Error('Missing required fields: Name, Category, Department');
        }

        const assetData = {
          name: row.Name,
          category: row.Category,
          department: row.Department,
          serialNumber: row.SerialNumber,
          condition: row.Condition || 'GOOD',
          status: row.Status || 'AVAILABLE',
          purchaseCost: parseFloat(row.PurchaseCost) || null,
        };

        await this.createAsset(assetData, userId);
        report.success++;
      } catch (err) {
        report.failed++;
        report.errors.push(`Row ${i + 1}: ${err.message}`);
      }
    }

    return report;
  }
}

module.exports = new AssetService();
