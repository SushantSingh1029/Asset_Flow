import { useState, useRef } from 'react';
import { Camera } from 'lucide-react';
import api from '../../api/axios';

const AvatarUpload = ({ currentAvatar, userId, onUploadSuccess }) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      // If userId is provided, it's admin editing another user, else it's the current user profile
      const url = userId ? `/users/${userId}/avatar` : '/profile/me/avatar';
      const response = await api.post(url, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (onUploadSuccess) onUploadSuccess(response.data.data.avatar);
    } catch (error) {
      console.error('Avatar upload failed', error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="relative inline-block">
      <div className="w-24 h-24 rounded-full overflow-hidden bg-slate-800 border-2 border-slate-700 flex items-center justify-center">
        {currentAvatar ? (
          <img src={`http://localhost:5000${currentAvatar}`} alt="Avatar" className="w-full h-full object-cover" />
        ) : (
          <span className="text-3xl text-slate-500">?</span>
        )}
      </div>
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        className="absolute bottom-0 right-0 p-2 bg-blue-600 rounded-full text-white hover:bg-blue-700 transition-colors shadow-lg border-2 border-[var(--color-surface-dark)] disabled:opacity-50"
      >
        <Camera className="w-4 h-4" />
      </button>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/jpeg, image/png, image/webp"
        className="hidden"
      />
    </div>
  );
};

export default AvatarUpload;
