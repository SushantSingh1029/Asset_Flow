import { useState, useEffect } from 'react';
import PageHeader from '../../../components/ui/PageHeader';
import DataTable from '../../../components/ui/DataTable';
import ApprovalStepper from '../../../components/ui/ApprovalStepper';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const Returns = () => {
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReturns = async () => {
    setLoading(true);
    try {
      const res = await api.get('/allocations?status=RETURN_REQUESTED');
      setAllocations(res.data.data.data);
    } catch (error) {
      toast.error('Failed to load returns');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, []);

  const handleApprove = async (id) => {
    try {
      await api.put(`/allocations/${id}/return/approve`, { conditionUpdate: 'GOOD' }); // For simplicity hardcoded condition update
      toast.success('Return processed successfully');
      fetchReturns();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    }
  };

  const columns = [
    { key: 'asset', label: 'Asset', render: (a) => `${a.name} (${a.assetId})` },
    { key: 'allocatedTo', label: 'Returned By', render: (u) => `${u.firstName} ${u.lastName}` },
    { key: 'returnNotes', label: 'Return Notes' },
    { key: 'status', label: 'Status', render: (s) => <ApprovalStepper currentStatus={s} type="ALLOCATION" /> }
  ];

  const renderActions = (row) => (
    <div className="flex gap-2 justify-end">
      <button onClick={() => handleApprove(row._id)} className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded">Inspect & Approve</button>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Returns Queue" description="Manage asset returns and inspections" />
      <DataTable columns={columns} data={allocations} isLoading={loading} renderActions={renderActions} />
    </div>
  );
};

export default Returns;
