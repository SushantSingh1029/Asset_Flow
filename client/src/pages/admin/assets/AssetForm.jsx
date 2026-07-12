import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PageHeader from '../../../components/ui/PageHeader';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';

const AssetForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    department: '',
    serialNumber: '',
    barcode: '',
    manufacturer: '',
    vendor: '',
    modelNumber: '',
    purchaseDate: '',
    purchaseCost: '',
    currentValue: '',
    warrantyExpiry: '',
    location: '',
    condition: 'GOOD',
    status: 'AVAILABLE',
    remarks: ''
  });

  const [categories, setCategories] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, deptRes] = await Promise.all([
          api.get('/categories?limit=100'),
          api.get('/departments?limit=100')
        ]);
        setCategories(catRes.data.data.data);
        setDepartments(deptRes.data.data.data);

        if (isEdit) {
          const assetRes = await api.get(`/assets/${id}`);
          const asset = assetRes.data.data;
          setFormData({
            ...asset,
            category: asset.category?._id || '',
            department: asset.department?._id || '',
            purchaseDate: asset.purchaseDate ? asset.purchaseDate.split('T')[0] : '',
            warrantyExpiry: asset.warrantyExpiry ? asset.warrantyExpiry.split('T')[0] : ''
          });
        }
      } catch (error) {
        console.error(error);
        toast.error('Failed to load form data');
      }
    };
    fetchData();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    
    // Clean empty strings to null for numbers/dates
    const payload = { ...formData };
    if (!payload.purchaseCost) payload.purchaseCost = null;
    if (!payload.currentValue) payload.currentValue = null;
    if (!payload.purchaseDate) payload.purchaseDate = null;
    if (!payload.warrantyExpiry) payload.warrantyExpiry = null;

    try {
      if (isEdit) {
        await api.put(`/assets/${id}`, payload);
        toast.success('Asset updated successfully');
      } else {
        await api.post('/assets', payload);
        toast.success('Asset created successfully');
      }
      navigate('/admin/assets');
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.errors?.[0] || 'Operation failed');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6 pb-12">
      <PageHeader 
        title={isEdit ? "Edit Asset" : "Register New Asset"} 
        description="Enter asset details and specifications" 
      />
      
      <form onSubmit={handleSubmit} className="bg-[var(--color-surface-dark)] border border-slate-800 rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-400 mb-1">Asset Name *</label>
            <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Category *</label>
            <select required name="category" value={formData.category} onChange={handleChange} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white">
              <option value="">Select Category</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Department *</label>
            <select required name="department" value={formData.department} onChange={handleChange} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white">
              <option value="">Select Department</option>
              {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Serial Number</label>
            <input type="text" name="serialNumber" value={formData.serialNumber} onChange={handleChange} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Manufacturer</label>
            <input type="text" name="manufacturer" value={formData.manufacturer} onChange={handleChange} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Purchase Cost</label>
            <input type="number" step="0.01" name="purchaseCost" value={formData.purchaseCost} onChange={handleChange} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Purchase Date</label>
            <input type="date" name="purchaseDate" value={formData.purchaseDate} onChange={handleChange} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Warranty Expiry</label>
            <input type="date" name="warrantyExpiry" value={formData.warrantyExpiry} onChange={handleChange} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Location</label>
            <input type="text" name="location" value={formData.location} onChange={handleChange} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Status</label>
            <select name="status" value={formData.status} onChange={handleChange} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white">
              <option value="AVAILABLE">Available</option>
              <option value="ALLOCATED">Allocated</option>
              <option value="RESERVED">Reserved</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="LOST">Lost</option>
              <option value="DAMAGED">Damaged</option>
              <option value="DISPOSED">Disposed</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Condition</label>
            <select name="condition" value={formData.condition} onChange={handleChange} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white">
              <option value="EXCELLENT">Excellent</option>
              <option value="GOOD">Good</option>
              <option value="FAIR">Fair</option>
              <option value="POOR">Poor</option>
              <option value="DAMAGED">Damaged</option>
            </select>
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-400 mb-1">Description</label>
            <textarea rows={3} name="description" value={formData.description} onChange={handleChange} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white" />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
          <button type="button" onClick={() => navigate(-1)} className="px-6 py-2 bg-slate-800 text-white rounded-lg font-medium transition-colors hover:bg-slate-700">
            Cancel
          </button>
          <button type="submit" disabled={isSaving} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50">
            {isSaving ? 'Saving...' : 'Save Asset'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AssetForm;
