import React, { useState, useEffect } from 'react';
import PageHeader from '../../../components/ui/PageHeader';
import DataTable from '../../../components/ui/DataTable';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const MaintenanceRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/maintenance/requests?limit=100');
      setRequests(res.data.data.data);
    } catch (error) {
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (id, action) => {
    try {
      if (action === 'APPROVE') {
        await api.put(`/maintenance/requests/${id}/approve`);
        toast.success('Request approved');
      } else if (action === 'REJECT') {
        await api.put(`/maintenance/requests/${id}/reject`, { reason: 'Rejected by admin' });
        toast.success('Request rejected');
      } else if (action === 'CREATE_WO') {
        await api.post(`/maintenance/requests/${id}/work-order`, { estimatedCost: 0, estimatedHours: 0 });
        toast.success('Work Order created successfully');
      }
      fetchRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    }
  };

  const columns = [
    { key: 'requestId', label: 'Request ID' },
    { key: 'issueTitle', label: 'Issue' },
    { key: 'asset', label: 'Asset', render: (a) => a ? a.name : 'Unknown' },
    { key: 'priority', label: 'Priority', render: (p) => (
      <span className={`px-2 py-1 text-xs rounded-full font-medium ${
        p === 'CRITICAL' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
        p === 'HIGH' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
        p === 'MEDIUM' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
        'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
      }`}>{p}</span>
    )},
    { key: 'status', label: 'Status' },
    { key: 'createdAt', label: 'Date', render: (d) => format(new Date(d), 'MMM d, yyyy') }
  ];

  const renderActions = (row) => (
    <div className="flex gap-2 justify-end">
      {row.status === 'REQUESTED' && (
        <>
          <button onClick={() => handleAction(row._id, 'APPROVE')} className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded">Approve</button>
          <button onClick={() => handleAction(row._id, 'REJECT')} className="px-3 py-1 bg-red-600/20 hover:bg-red-600 text-red-500 hover:text-white text-sm rounded">Reject</button>
        </>
      )}
      {row.status === 'APPROVED' && (
        <button onClick={() => handleAction(row._id, 'CREATE_WO')} className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded">Create Work Order</button>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Maintenance Requests" description="Review and approve maintenance tickets" />
      <DataTable columns={columns} data={requests} isLoading={loading} renderActions={renderActions} />
    </div>
  );
};

export default MaintenanceRequests;
