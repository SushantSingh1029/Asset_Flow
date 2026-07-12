import React, { useState, useEffect } from 'react';
import PageHeader from '../../../components/ui/PageHeader';
import DataTable from '../../../components/ui/DataTable';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings?limit=100');
      setBookings(res.data.data.data);
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      if (action === 'CANCEL') {
        await api.put(`/bookings/${id}/cancel`);
      } else if (action === 'CHECK_IN') {
        await api.put(`/bookings/${id}/check-in`);
      } else if (action === 'CHECK_OUT') {
        await api.put(`/bookings/${id}/check-out`);
      } else if (action === 'COMPLETE') {
        await api.put(`/bookings/${id}/complete`);
      }
      toast.success(`Booking ${action.toLowerCase().replace('_', ' ')} successful`);
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    }
  };

  const columns = [
    { key: 'bookingId', label: 'Booking ID' },
    { key: 'resource', label: 'Resource', render: (r) => r?.name || 'N/A' },
    { key: 'bookedBy', label: 'Booked By', render: (u) => u ? `${u.firstName} ${u.lastName}` : 'N/A' },
    { key: 'purpose', label: 'Purpose' },
    { key: 'time', label: 'Schedule', render: (_, row) => `${format(new Date(row.startTime), 'MMM d, h:mm a')} - ${format(new Date(row.endTime), 'h:mm a')}` },
    { 
      key: 'status', 
      label: 'Status', 
      render: (s) => (
        <span className={`px-2 py-1 text-xs rounded-full font-medium ${
          s === 'APPROVED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
          s === 'PENDING_APPROVAL' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
          s === 'CHECKED_IN' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
          s === 'COMPLETED' ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' :
          'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
        }`}>
          {s.replace('_', ' ')}
        </span>
      )
    }
  ];

  const renderActions = (row) => (
    <div className="flex gap-2 justify-end">
      {row.status === 'APPROVED' && (
        <button onClick={() => handleAction(row._id, 'CHECK_IN')} className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded">Check-In</button>
      )}
      {row.status === 'CHECKED_IN' && (
        <button onClick={() => handleAction(row._id, 'CHECK_OUT')} className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white text-sm rounded">Check-Out</button>
      )}
      {row.status === 'CHECKED_OUT' && (
        <button onClick={() => handleAction(row._id, 'COMPLETE')} className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded">Complete</button>
      )}
      {(row.status === 'REQUESTED' || row.status === 'PENDING_APPROVAL' || row.status === 'APPROVED') && (
        <button onClick={() => handleAction(row._id, 'CANCEL')} className="px-3 py-1 bg-red-600/20 hover:bg-red-600 text-red-500 hover:text-white text-sm rounded transition-colors">Cancel</button>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Bookings" 
        description="View and manage all resource reservations" 
      />
      <DataTable 
        columns={columns} 
        data={bookings} 
        isLoading={loading} 
        renderActions={renderActions}
      />
    </div>
  );
};

export default Bookings;
