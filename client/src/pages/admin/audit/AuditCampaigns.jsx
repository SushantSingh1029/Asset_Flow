import React, { useState, useEffect } from 'react';
import PageHeader from '../../../components/ui/PageHeader';
import DataTable from '../../../components/ui/DataTable';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { FileText, Download } from 'lucide-react';

const AuditCampaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const res = await api.get('/audit/campaigns?limit=100');
      setCampaigns(res.data.data.data);
    } catch (error) {
      toast.error('Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleAction = async (id, action) => {
    try {
      await api.put(`/audit/campaigns/${id}/action`, { action });
      toast.success(`Campaign ${action.toLowerCase()}ed`);
      fetchCampaigns();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    }
  };

  const downloadReport = async (id, type) => {
    try {
      const response = await api.get(`/audit/campaigns/${id}/export/${type}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Audit_Report_${id}.${type === 'excel' ? 'xlsx' : 'pdf'}`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      toast.error('Failed to download report');
    }
  };

  const columns = [
    { key: 'campaignId', label: 'ID' },
    { key: 'title', label: 'Title' },
    { key: 'progress', label: 'Progress', render: (p) => (
      <div className="w-full flex items-center gap-2">
        <div className="w-24 bg-gray-200 dark:bg-gray-800 rounded-full h-2">
          <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${p}%` }} />
        </div>
        <span className="text-xs text-gray-500">{p}%</span>
      </div>
    )},
    { key: 'status', label: 'Status' },
    { key: 'totalAssets', label: 'Total Assets' },
    { key: 'startDate', label: 'Start Date', render: (d) => format(new Date(d), 'MMM d, yyyy') }
  ];

  const renderActions = (row) => (
    <div className="flex gap-2 justify-end">
      {row.status === 'ASSIGNED' && (
        <button onClick={() => handleAction(row._id, 'START')} className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded">Start</button>
      )}
      {row.status === 'UNDER_REVIEW' && (
        <button onClick={() => handleAction(row._id, 'COMPLETE')} className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded">Complete</button>
      )}
      {row.status === 'COMPLETED' && (
        <button onClick={() => handleAction(row._id, 'CLOSE')} className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white text-sm rounded">Close</button>
      )}
      <button onClick={() => downloadReport(row._id, 'pdf')} className="p-1 hover:bg-red-100 text-red-600 rounded transition" title="PDF">
        <FileText size={18} />
      </button>
      <button onClick={() => downloadReport(row._id, 'excel')} className="p-1 hover:bg-green-100 text-green-600 rounded transition" title="Excel">
        <Download size={18} />
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Audit Campaigns" description="Manage enterprise audit cycles" />
      <DataTable columns={columns} data={campaigns} isLoading={loading} renderActions={renderActions} />
    </div>
  );
};

export default AuditCampaigns;
