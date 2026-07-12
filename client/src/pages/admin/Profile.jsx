import { useState, useEffect } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import AvatarUpload from '../../components/ui/AvatarUpload';
import api from '../../api/axios';
import { useAuth } from '../../hooks/useAuth';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({ phone: '', designation: '' });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/profile/me');
        setProfile(res.data.data);
        setFormData({
          phone: res.data.data.phone || '',
          designation: res.data.data.designation || ''
        });
      } catch (error) {
        console.error(error);
      }
    };
    fetchProfile();
  }, []);

  const handleAvatarSuccess = (newAvatarUrl) => {
    setProfile({ ...profile, avatar: newAvatarUrl });
    // Update global auth state if necessary
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await api.put('/profile/me', formData);
      setProfile(res.data.data);
      alert('Profile updated successfully');
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  if (!profile) return <div>Loading...</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader title="My Profile" description="Manage your personal information" />

      <div className="bg-[var(--color-surface-dark)] border border-slate-800 rounded-xl p-6">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex flex-col items-center gap-4">
            <AvatarUpload currentAvatar={profile.avatar} onUploadSuccess={handleAvatarSuccess} />
            <div className="text-center">
              <h3 className="text-lg font-bold text-white">{profile.fullName}</h3>
              <p className="text-sm text-slate-400">{profile.role}</p>
            </div>
          </div>

          <div className="flex-1">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">First Name</label>
                  <input type="text" disabled value={profile.firstName} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-300 opacity-70" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Last Name</label>
                  <input type="text" disabled value={profile.lastName} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-300 opacity-70" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Email</label>
                  <input type="email" disabled value={profile.email} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-300 opacity-70" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Employee ID</label>
                  <input type="text" disabled value={profile.employeeId} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-300 opacity-70" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Phone</label>
                  <input 
                    type="text" 
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Designation</label>
                  <input 
                    type="text" 
                    value={formData.designation}
                    onChange={(e) => setFormData({...formData, designation: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all" 
                  />
                </div>
              </div>
              <div className="flex justify-end pt-4">
                <button type="submit" disabled={isSaving} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50">
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
