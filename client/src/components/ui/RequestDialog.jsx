import { useState } from 'react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import { X } from 'lucide-react';

const RequestDialog = ({ isOpen, onClose, asset, onRequestSuccess, type = 'ALLOCATION' }) => {
  const [formData, setFormData] = useState({
    toUser: '',
    reason: '',
    expectedReturnDate: ''
  });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load users when opening
  useState(() => {
    if (isOpen) {
      api.get('/users?limit=100').then(res => setUsers(res.data.data.data)).catch(console.error);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (type === 'ALLOCATION') {
        await api.post('/allocations/request', {
          assetId: asset._id,
          allocatedTo: formData.toUser,
          notes: formData.reason,
          expectedReturnDate: formData.expectedReturnDate
        });
        toast.success('Allocation requested successfully');
      } else {
        await api.post('/transfers/request', {
          assetId: asset._id,
          toUser: formData.toUser,
          reason: formData.reason
        });
        toast.success('Transfer requested successfully');
      }
      onRequestSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-slate-800">
          <h3 className="text-lg font-semibold text-white">Request {type === 'ALLOCATION' ? 'Allocation' : 'Transfer'}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1">{type === 'ALLOCATION' ? 'Allocate To' : 'Transfer To'}</label>
            <select required value={formData.toUser} onChange={e => setFormData({...formData, toUser: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white">
              <option value="">Select User</option>
              {users.map(u => <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>)}
            </select>
          </div>
          
          <div>
            <label className="block text-sm text-slate-400 mb-1">Reason / Notes</label>
            <textarea required value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white" rows="3"></textarea>
          </div>

          {type === 'ALLOCATION' && (
            <div>
              <label className="block text-sm text-slate-400 mb-1">Expected Return Date (Optional)</label>
              <input type="date" value={formData.expectedReturnDate} onChange={e => setFormData({...formData, expectedReturnDate: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert" />
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-800 text-white rounded-lg">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded-lg">{loading ? 'Submitting...' : 'Submit Request'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RequestDialog;
