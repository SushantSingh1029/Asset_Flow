import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import SearchBar from '../../components/ui/SearchBar';
import Pagination from '../../components/ui/Pagination';
import StatusBadge from '../../components/ui/StatusBadge';
import ConfirmationDialog from '../../components/ui/ConfirmationDialog';
import api from '../../api/axios';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [catToDelete, setCatToDelete] = useState(null);

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/categories', {
        params: { search, page: meta.page, sortBy: sortField, sortOrder }
      });
      setCategories(res.data.data.data);
      setMeta(res.data.data.meta);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [search, meta.page, sortField, sortOrder]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleSort = (field) => {
    setSortOrder(sortField === field && sortOrder === 'asc' ? 'desc' : 'asc');
    setSortField(field);
  };

  const handleDeleteClick = (cat) => {
    setCatToDelete(cat);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/categories/${catToDelete._id}`);
      fetchCategories();
    } catch (error) {
      console.error(error);
    } finally {
      setIsDeleteDialogOpen(false);
    }
  };

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'assetPrefix', label: 'Prefix', sortable: true },
    { key: 'depreciationYears', label: 'Depreciation (Yrs)', sortable: true },
    { key: 'parentCategory', label: 'Parent Category', render: (parent) => parent?.name || 'None' },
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
        title="Category Management" 
        description="Manage asset categories and prefixes"
        action={
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium">
            <Plus className="w-4 h-4" /> Add Category
          </button>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-[var(--color-surface-dark)] p-4 rounded-lg border border-[var(--color-border-dark)]">
        <SearchBar onSearch={setSearch} placeholder="Search categories..." />
      </div>

      <DataTable 
        columns={columns} 
        data={categories} 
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
        title="Delete Category"
        message={`Are you sure you want to delete ${catToDelete?.name}?`}
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteDialogOpen(false)}
      />
    </div>
  );
};

export default Categories;
