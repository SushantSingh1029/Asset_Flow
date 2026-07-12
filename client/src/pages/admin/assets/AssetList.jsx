import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, Download, Upload, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../../../components/ui/PageHeader';
import DataTable from '../../../components/ui/DataTable';
import SearchBar from '../../../components/ui/SearchBar';
import Pagination from '../../../components/ui/Pagination';
import AssetStatusBadge from '../../../components/ui/AssetStatusBadge';
import ConditionBadge from '../../../components/ui/ConditionBadge';
import ConfirmationDialog from '../../../components/ui/ConfirmationDialog';
import RequestDialog from '../../../components/ui/RequestDialog';
import api from '../../../api/axios';

const AssetList = () => {
  const [assets, setAssets] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  
  // Dashboard stats from DB values could be requested, but for now we calculate from total or a specific stats endpoint
  // I will add a separate fetch for stats if needed, or rely on `total`
  
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [assetToDelete, setAssetToDelete] = useState(null);
  
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [requestType, setRequestType] = useState('ALLOCATION');
  const [selectedAsset, setSelectedAsset] = useState(null);

  const fetchAssets = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/assets', {
        params: { search, page: meta.page, sortBy: sortField, sortOrder }
      });
      setAssets(res.data.data.data);
      setMeta(res.data.data.meta);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [search, meta.page, sortField, sortOrder]);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  const handleSort = (field) => {
    setSortOrder(sortField === field && sortOrder === 'asc' ? 'desc' : 'asc');
    setSortField(field);
  };

  const handleDeleteClick = (asset) => {
    setAssetToDelete(asset);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/assets/${assetToDelete._id}`);
      fetchAssets();
    } catch (error) {
      console.error(error);
    } finally {
      setIsDeleteDialogOpen(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get('/assets/export?format=csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'assets_export.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Export failed', error);
    }
  };

  const columns = [
    { key: 'assetId', label: 'Asset ID', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'category', label: 'Category', render: (cat) => cat?.name || 'N/A' },
    { key: 'department', label: 'Department', render: (dept) => dept?.name || 'N/A' },
    { key: 'condition', label: 'Condition', sortable: true, render: (cond) => <ConditionBadge condition={cond} /> },
    { key: 'status', label: 'Status', sortable: true, render: (status) => <AssetStatusBadge status={status} /> }
  ];

  const handleRequestClick = (asset, type) => {
    setSelectedAsset(asset);
    setRequestType(type);
    setIsRequestOpen(true);
  };

  const renderActions = (row) => (
    <div className="flex justify-end gap-2">
      {row.status === 'AVAILABLE' && (
        <button onClick={() => handleRequestClick(row, 'ALLOCATION')} className="p-1.5 text-slate-400 hover:text-green-400 transition-colors bg-slate-800 rounded-lg" title="Request Allocation">
          <Plus className="w-4 h-4" />
        </button>
      )}
      {row.status === 'ALLOCATED' && (
        <button onClick={() => handleRequestClick(row, 'TRANSFER')} className="p-1.5 text-slate-400 hover:text-blue-400 transition-colors bg-slate-800 rounded-lg" title="Request Transfer">
          <Edit2 className="w-4 h-4" /> 
        </button>
      )}
      <Link to={`/admin/assets/${row._id}`} className="p-1.5 text-slate-400 hover:text-green-400 transition-colors bg-slate-800 rounded-lg">
        <Eye className="w-4 h-4" />
      </Link>
      <Link to={`/admin/assets/${row._id}/edit`} className="p-1.5 text-slate-400 hover:text-blue-400 transition-colors bg-slate-800 rounded-lg">
        <Edit2 className="w-4 h-4" />
      </Link>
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
        title="Asset Directory" 
        description="Manage enterprise assets, conditions, and statuses"
        action={
          <div className="flex gap-2">
            <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors font-medium border border-slate-700">
              <Download className="w-4 h-4" /> Export
            </button>
            <Link to="/admin/assets/new" className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium">
              <Plus className="w-4 h-4" /> Add Asset
            </Link>
          </div>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-[var(--color-surface-dark)] p-4 rounded-lg border border-[var(--color-border-dark)]">
        <SearchBar onSearch={setSearch} placeholder="Search assets by ID, name, or serial..." />
      </div>

      <DataTable 
        columns={columns} 
        data={assets} 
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
        title="Delete Asset"
        message={`Are you sure you want to delete asset ${assetToDelete?.assetId}?`}
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteDialogOpen(false)}
      />

      <RequestDialog
        isOpen={isRequestOpen}
        onClose={() => setIsRequestOpen(false)}
        asset={selectedAsset}
        type={requestType}
        onRequestSuccess={fetchAssets}
      />
    </div>
  );
};

export default AssetList;
