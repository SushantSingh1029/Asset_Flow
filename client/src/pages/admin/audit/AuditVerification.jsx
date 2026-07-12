import React, { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import PageHeader from '../../../components/ui/PageHeader';
import { Card, CardContent } from '../../../components/ui/card';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';

const AuditVerification = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaign, setSelectedCampaign] = useState('');
  const [scannedAsset, setScannedAsset] = useState(null);
  const [scanResult, setScanResult] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch Active Campaigns
    api.get('/audit/campaigns?status=IN_PROGRESS').then(res => setCampaigns(res.data.data.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (selectedCampaign) {
      const scanner = new Html5QrcodeScanner("reader", { fps: 10, qrbox: { width: 250, height: 250 } }, false);
      scanner.render(onScanSuccess, onScanFailure);
      
      return () => {
        scanner.clear().catch(error => console.error("Failed to clear html5QrcodeScanner. ", error));
      };
    }
  }, [selectedCampaign]);

  const onScanSuccess = async (decodedText) => {
    if (decodedText !== scanResult) {
      setScanResult(decodedText);
      toast.success('QR Code Detected!');
      
      try {
        // Assume decodedText is the Asset ID or Mongoose _id. We will fetch it from items.
        const res = await api.get(`/audit/campaigns/${selectedCampaign}/items`);
        const item = res.data.data.find(i => i.asset.assetId === decodedText || i.asset._id === decodedText);
        
        if (item) {
          setScannedAsset(item);
        } else {
          toast.error('Asset not found in this campaign');
        }
      } catch (err) {
        toast.error('Failed to resolve asset');
      }
    }
  };

  const onScanFailure = (error) => {
    // Ignore routine failures
  };

  const submitVerification = async (status) => {
    if (!scannedAsset) return;
    setLoading(true);
    try {
      await api.put(`/audit/campaigns/${selectedCampaign}/verify`, {
        assetId: scannedAsset.asset._id,
        status,
        remarks: 'Verified via Scanner'
      });
      toast.success(`Asset marked as ${status}`);
      setScannedAsset(null);
      setScanResult('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader title="Audit Verification" description="Scan and verify physical assets" />

      <Card>
        <CardContent className="p-6">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Active Campaign</label>
          <select 
            className="w-full p-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-md shadow-sm mb-6"
            value={selectedCampaign}
            onChange={(e) => setSelectedCampaign(e.target.value)}
          >
            <option value="">-- Choose Campaign --</option>
            {campaigns.map(c => <option key={c._id} value={c._id}>{c.title} ({c.campaignId})</option>)}
          </select>

          {selectedCampaign && !scannedAsset && (
            <div className="w-full flex justify-center">
              <div id="reader" className="w-full max-w-md overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800" />
            </div>
          )}

          {scannedAsset && (
            <div className="space-y-6 p-6 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-900/30">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Asset Detected</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Name</p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">{scannedAsset.asset.name}</p>
                </div>
                <div>
                  <p className="text-gray-500">Asset ID</p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">{scannedAsset.asset.assetId}</p>
                </div>
                <div>
                  <p className="text-gray-500">Expected Location</p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">{scannedAsset.expectedLocation}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-4 border-t border-blue-200 dark:border-blue-800">
                <button onClick={() => submitVerification('VERIFIED')} disabled={loading} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg">Mark Verified</button>
                <button onClick={() => submitVerification('MISPLACED')} disabled={loading} className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg">Mark Misplaced</button>
                <button onClick={() => submitVerification('DAMAGED')} disabled={loading} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg">Mark Damaged</button>
                <button onClick={() => setScannedAsset(null)} className="px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-900 dark:text-white rounded-lg ml-auto">Cancel</button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AuditVerification;
