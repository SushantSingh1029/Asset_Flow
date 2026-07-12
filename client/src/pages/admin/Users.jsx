import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import SearchBar from '../../components/ui/SearchBar';
import Pagination from '../../components/ui/Pagination';
import StatusBadge from '../../components/ui/StatusBadge';
import RoleBadge from '../../components/ui/RoleBadge';
import ConfirmationDialog from '../../components/ui/ConfirmationDialog';
import api from '../../api/axios';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/users', {
        params: { search, page: meta.page, sortBy: sortField, sortOrder }
      });
      setUsers(res.data.data.data);
      setMeta(res.data.data.meta);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [search, meta.page, sortField, sortOrder]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSort = (field) => {
    setSortOrder(sortField === field && sortOrder === 'asc' ? 'desc' : 'asc');
    setSortField(field);
  };

  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/users/${userToDelete._id}`);
      fetchUsers();
    } catch (error) {
      console.error(error);
    } finally {
      setIsDeleteDialogOpen(false);
    }
  };

  const columns = [
    { key: 'employeeId', label: 'Emp ID', sortable: true },
    { key: 'fullName', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'role', label: 'Role', sortable: true, render: (role) => <RoleBadge role={role} /> },
    { key: 'department', label: 'Department', render: (dept) => dept?.name || 'N/A' },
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
        title="User Management" 
        description="Manage system users and access roles"
        action={
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium">
            <Plus className="w-4 h-4" /> Add User
          </button>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-[var(--color-surface-dark)] p-4 rounded-lg border border-[var(--color-border-dark)]">
        <SearchBar onSearch={setSearch} placeholder="Search users by name, email, or ID..." />
        {/* FilterPanel can be added here if needed */}
      </div>

      <DataTable 
        columns={columns} 
        data={users} 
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
        title="Delete User"
        message={`Are you sure you want to delete ${userToDelete?.fullName}? This action can be reversed by an administrator later.`}
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteDialogOpen(false)}
      />
    </div>
  );
};

export default Users;
