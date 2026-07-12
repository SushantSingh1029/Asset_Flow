import React, { useState, useEffect } from 'react';
import PageHeader from '../../../components/ui/PageHeader';
import DataTable from '../../../components/ui/DataTable';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';

const Technicians = () => {
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTechnicians = async () => {
    setLoading(true);
    try {
      const res = await api.get('/technicians?limit=100');
      setTechnicians(res.data.data.data);
    } catch (error) {
      toast.error('Failed to load technicians');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTechnicians();
  }, []);

  const columns = [
    { key: 'employeeReference', label: 'Emp ID' },
    { key: 'user', label: 'Name', render: (u) => u ? `${u.firstName} ${u.lastName}` : 'N/A' },
    { key: 'skills', label: 'Skills', render: (s) => s.join(', ') || 'General' },
    { key: 'currentWorkload', label: 'Active Tickets', render: (w) => <span className="font-bold text-blue-600 dark:text-blue-400">{w}</span> },
    { key: 'availability', label: 'Availability', render: (a) => (
      <span className={`px-2 py-1 text-xs rounded-full font-medium ${
        a === 'AVAILABLE' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
        a === 'BUSY' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
        'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
      }`}>{a.replace('_', ' ')}</span>
    )}
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Technicians Directory" description="Manage maintenance staff and monitor workload" />
      <DataTable columns={columns} data={technicians} isLoading={loading} />
    </div>
  );
};

export default Technicians;
