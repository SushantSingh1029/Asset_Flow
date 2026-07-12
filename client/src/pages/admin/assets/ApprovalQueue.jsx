import { useState, useEffect } from 'react';
import PageHeader from '../../../components/ui/PageHeader';
import DataTable from '../../../components/ui/DataTable';
import ApprovalStepper from '../../../components/ui/ApprovalStepper';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const ApprovalQueue = () => {
  const [allocations, setAllocations] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('ALLOCATIONS');
  const [loading, setLoading] = useState(true);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const [allocRes, transRes, bookRes] = await Promise.all([
        api.get('/allocations?status=REQUESTED'), // could add DEPT_APPROVED based on role
        api.get('/transfers?status=REQUESTED'),
        api.get('/bookings?status=PENDING_APPROVAL')
      ]);
      setAllocations(allocRes.data.data.data);
      setTransfers(transRes.data.data.data);
      setBookings(bookRes.data.data.data);
    } catch (error) {
      toast.error('Failed to load queue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleAction = async (type, id, action, level = 'dept') => {
    try {
      if (type === 'ALLOCATION') {
        if (action === 'APPROVE') {
          await api.put(`/allocations/${id}/approve/${level}`);
        } else {
          await api.put(`/allocations/${id}/reject`, { reason: 'Rejected by approver' });
        }
      } else if (type === 'TRANSFER') {
        if (action === 'APPROVE') {
          await api.put(`/transfers/${id}/approve`);
        } else {
          await api.put(`/transfers/${id}/reject`, { reason: 'Rejected by approver' });
        }
      } else if (type === 'BOOKING') {
        if (action === 'APPROVE') {
          await api.put(`/bookings/${id}/approve`);
        } else {
          await api.put(`/bookings/${id}/reject`, { reason: 'Rejected by approver' });
        }
      }
      toast.success('Action successful');
      fetchQueue();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    }
  };

  const allocColumns = [
    { key: 'asset', label: 'Asset', render: (a) => `${a.name} (${a.assetId})` },
    { key: 'requestedBy', label: 'Requested By', render: (u) => `${u.firstName} ${u.lastName}` },
    { key: 'allocatedTo', label: 'Allocated To', render: (u) => `${u.firstName} ${u.lastName}` },
    { key: 'createdAt', label: 'Date', render: (d) => format(new Date(d), 'MMM d, yyyy') },
    { key: 'status', label: 'Status', render: (s) => <ApprovalStepper currentStatus={s} type="ALLOCATION" /> }
  ];

  const transColumns = [
    { key: 'asset', label: 'Asset', render: (a) => `${a.name} (${a.assetId})` },
    { key: 'fromUser', label: 'From', render: (u) => `${u.firstName} ${u.lastName}` },
    { key: 'toUser', label: 'To', render: (u) => `${u.firstName} ${u.lastName}` },
    { key: 'createdAt', label: 'Date', render: (d) => format(new Date(d), 'MMM d, yyyy') },
    { key: 'status', label: 'Status', render: (s) => <ApprovalStepper currentStatus={s} type="TRANSFER" /> }
  ];

  const bookColumns = [
    { key: 'resource', label: 'Resource', render: (r) => r?.name },
    { key: 'bookedBy', label: 'Booked By', render: (u) => `${u?.firstName} ${u?.lastName}` },
    { key: 'purpose', label: 'Purpose' },
    { key: 'startTime', label: 'Time', render: (d, row) => `${format(new Date(d), 'MMM d, h:mm a')} - ${format(new Date(row.endTime), 'h:mm a')}` },
    { key: 'status', label: 'Status', render: (s) => <span className="text-amber-500 font-medium">{s}</span> }
  ];

  const renderAllocActions = (row) => (
    <div className="flex gap-2 justify-end">
      {row.status === 'REQUESTED' && (
        <button onClick={() => handleAction('ALLOCATION', row._id, 'APPROVE', 'dept')} className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded">Approve (Dept)</button>
      )}
      {row.status === 'DEPT_APPROVED' && (
        <button onClick={() => handleAction('ALLOCATION', row._id, 'APPROVE', 'manager')} className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded">Approve (Mgr)</button>
      )}
      <button onClick={() => handleAction('ALLOCATION', row._id, 'REJECT')} className="px-3 py-1 bg-red-600/20 hover:bg-red-600 text-red-500 hover:text-white text-sm rounded transition-colors">Reject</button>
    </div>
  );

  const renderTransActions = (row) => (
    <div className="flex gap-2 justify-end">
      <button onClick={() => handleAction('TRANSFER', row._id, 'APPROVE')} className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded">Approve</button>
      <button onClick={() => handleAction('TRANSFER', row._id, 'REJECT')} className="px-3 py-1 bg-red-600/20 hover:bg-red-600 text-red-500 hover:text-white text-sm rounded transition-colors">Reject</button>
    </div>
  );

  const renderBookActions = (row) => (
    <div className="flex gap-2 justify-end">
      <button onClick={() => handleAction('BOOKING', row._id, 'APPROVE')} className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded">Approve</button>
      <button onClick={() => handleAction('BOOKING', row._id, 'REJECT')} className="px-3 py-1 bg-red-600/20 hover:bg-red-600 text-red-500 hover:text-white text-sm rounded transition-colors">Reject</button>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Approval Queue" description="Manage pending allocations and transfers" />
      
      <div className="flex gap-4 border-b border-slate-800 pb-2">
        <button onClick={() => setActiveTab('ALLOCATIONS')} className={`px-4 py-2 font-medium rounded-lg transition-colors ${activeTab === 'ALLOCATIONS' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
          Allocations ({allocations.length})
        </button>
        <button onClick={() => setActiveTab('TRANSFERS')} className={`px-4 py-2 font-medium rounded-lg transition-colors ${activeTab === 'TRANSFERS' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
          Transfers ({transfers.length})
        </button>
        <button onClick={() => setActiveTab('BOOKINGS')} className={`px-4 py-2 font-medium rounded-lg transition-colors ${activeTab === 'BOOKINGS' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
          Bookings ({bookings.length})
        </button>
      </div>

      {activeTab === 'ALLOCATIONS' ? (
        <DataTable columns={allocColumns} data={allocations} isLoading={loading} renderActions={renderAllocActions} />
      ) : activeTab === 'TRANSFERS' ? (
        <DataTable columns={transColumns} data={transfers} isLoading={loading} renderActions={renderTransActions} />
      ) : (
        <DataTable columns={bookColumns} data={bookings} isLoading={loading} renderActions={renderBookActions} />
      )}
    </div>
  );
};

export default ApprovalQueue;
