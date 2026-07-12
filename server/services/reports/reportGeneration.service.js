const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const AuditCampaign = require('../../models/AuditCampaign');
const AuditItem = require('../../models/AuditItem');

class ReportGenerationService {
  async generateCampaignPDF(campaignId, res) {
    const campaign = await AuditCampaign.findById(campaignId).populate('department createdBy');
    const items = await AuditItem.find({ campaign: campaignId }).populate('asset auditor');

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Audit_Report_${campaign.campaignId}.pdf`);
    doc.pipe(res);

    doc.fontSize(20).text(`Audit Campaign Report: ${campaign.campaignId}`, { align: 'center' });
    doc.moveDown();
    
    doc.fontSize(12).text(`Title: ${campaign.title}`);
    doc.text(`Department: ${campaign.department ? campaign.department.name : 'All'}`);
    doc.text(`Status: ${campaign.status}`);
    doc.text(`Progress: ${campaign.progress}%`);
    doc.text(`Total Assets: ${campaign.totalAssets}`);
    doc.text(`Verified: ${campaign.verifiedAssets} | Missing: ${campaign.missingAssets} | Damaged: ${campaign.damagedAssets}`);
    doc.moveDown();

    doc.fontSize(16).text('Verification Details', { underline: true });
    doc.moveDown();

    items.forEach(item => {
      doc.fontSize(10).text(`Asset: ${item.asset?.name} (${item.asset?.assetId})`);
      doc.text(`Status: ${item.verificationStatus}`);
      doc.text(`Auditor: ${item.auditor?.firstName || 'System'}`);
      doc.text(`Remarks: ${item.remarks || 'None'}`);
      doc.moveDown();
    });

    doc.end();
  }

  async generateCampaignExcel(campaignId, res) {
    const campaign = await AuditCampaign.findById(campaignId);
    const items = await AuditItem.find({ campaign: campaignId }).populate('asset auditor');

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Audit Items');

    worksheet.columns = [
      { header: 'Asset ID', key: 'assetId', width: 20 },
      { header: 'Asset Name', key: 'assetName', width: 30 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Condition', key: 'condition', width: 15 },
      { header: 'Auditor', key: 'auditor', width: 20 },
      { header: 'Remarks', key: 'remarks', width: 40 },
    ];

    items.forEach(item => {
      worksheet.addRow({
        assetId: item.asset?.assetId,
        assetName: item.asset?.name,
        status: item.verificationStatus,
        condition: item.condition,
        auditor: item.auditor ? `${item.auditor.firstName} ${item.auditor.lastName}` : 'N/A',
        remarks: item.remarks
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=Audit_Report_${campaign.campaignId}.xlsx`);
    
    await workbook.xlsx.write(res);
    res.end();
  }
}

module.exports = new ReportGenerationService();
