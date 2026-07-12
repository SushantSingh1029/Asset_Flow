import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import SearchBar from '../../components/ui/SearchBar';
import Pagination from '../../components/ui/Pagination';
import StatusBadge from '../../components/ui/StatusBadge';
import ConfirmationDialog from '../../components/ui/ConfirmationDialog';
import api from '../../api/axios';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deptToDelete, setDeptToDelete] = useState(null);

  const fetchDepartments = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/departments', {
        params: { search, page: meta.page, sortBy: sortField, sortOrder }
      });
      setDepartments(res.data.data.data);
      setMeta(res.data.data.meta);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [search, meta.page, sortField, sortOrder]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const handleSort = (field) => {
    setSortOrder(sortField === field && sortOrder === 'asc' ? 'desc' : 'asc');
    setSortField(field);
  };

  const handleDeleteClick = (dept) => {
    setDeptToDelete(dept);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/departments/${deptToDelete._id}`);
      fetchDepartments();
    } catch (error) {
      console.error(error);
    } finally {
      setIsDeleteDialogOpen(false);
    }
  };

  const columns = [
    { key: 'code', label: 'Code', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'manager', label: 'Manager', render: (mgr) => mgr ? `${mgr.firstName} ${mgr.lastName}` : 'Unassigned' },
    { key: 'assetManager', label: 'Asset Manager', render: (mgr) => mgr ? `${mgr.firstName} ${mgr.lastName}` : 'Unassigned' },
    { key: 'isActive', label: 'Status', sortable: true, render: (isActive) => <StatusBadge status={isActive} /> }
  ];

  const renderActions = (row) => (
    <div className="flex justify-end gap-2">
      <button className="p-1.5 text-slate-400 hover:text-blue-400 transition-colors bg-slate-800 rounded-lg">
        <Edit2 className="w-4 h-4" />
      </button>
      <button 
        onClick={() => handleDeleteClick(row)}
        className="p-1.5 text-slate-400 hover:text-red-400 transition-colors bg-slate-800 rounded-lg"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Department Management" 
        description="Manage organizational departments and assignments"
        action={
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium">
            <Plus className="w-4 h-4" /> Add Department
          </button>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-[var(--color-surface-dark)] p-4 rounded-lg border border-[var(--color-border-dark)]">
        <SearchBar onSearch={setSearch} placeholder="Search departments..." />
      </div>

      <DataTable 
        columns={columns} 
        data={departments} 
        isLoading={isLoading}
        sortField={sortField}
        sortOrder={sortOrder}
        onSort={handleSort}
        renderActions={renderActions}
      />

      <Pagination 
        currentPage={meta.page}
        totalPages={meta.totalPages}
        onPageChange={(page) => setMeta(prev => ({ ...prev, page }))}
      />

      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        title="Delete Department"
        message={`Are you sure you want to delete ${deptToDelete?.name}?`}
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteDialogOpen(false)}
      />
    </div>
  );
};

export default Departments;
