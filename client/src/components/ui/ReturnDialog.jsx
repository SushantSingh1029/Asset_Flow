import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import { X } from 'lucide-react';

const ReturnDialog = ({ isOpen, onClose, allocation, onSuccess }) => {
  const [returnNotes, setReturnNotes] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !allocation) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post(`/allocations/${allocation._id}/return/request`, { returnNotes });
      toast.success('Return requested successfully');
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to request return');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-slate-800">
          <h3 className="text-lg font-semibold text-white">Return Asset</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="bg-slate-800 p-3 rounded-lg text-sm text-slate-300">
            You are requesting to return <span className="font-medium text-white">{allocation.asset.name} ({allocation.asset.assetId})</span>.
          </div>
          
          <div>
            <label className="block text-sm text-slate-400 mb-1">Return Notes / Reason</label>
            <textarea required value={returnNotes} onChange={e => setReturnNotes(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white" rows="3" placeholder="Condition of asset, reason for return..."></textarea>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-800 text-white rounded-lg">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded-lg">{loading ? 'Submitting...' : 'Submit Request'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReturnDialog;
