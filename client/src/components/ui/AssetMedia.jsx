import { useState, useRef } from 'react';
import { FileUp, File, X, Image as ImageIcon } from 'lucide-react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';

export const DocumentUploader = ({ assetId, onUploadSuccess }) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const formData = new FormData();
    Array.from(files).forEach(file => formData.append('documents', file));

    setIsUploading(true);
    try {
      const res = await api.post(`/assets/${assetId}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Documents uploaded');
      if (onUploadSuccess) onUploadSuccess(res.data.data);
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div>
      <input type="file" multiple ref={fileInputRef} onChange={handleUpload} className="hidden" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv" />
      <button 
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors font-medium border border-slate-700 disabled:opacity-50"
      >
        <FileUp className="w-4 h-4" /> {isUploading ? 'Uploading...' : 'Upload Document'}
      </button>
    </div>
  );
};

export const ImageGallery = ({ assetId, images = [], onUploadSuccess }) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const formData = new FormData();
    Array.from(files).forEach(file => formData.append('images', file));

    setIsUploading(true);
    try {
      const res = await api.post(`/assets/${assetId}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Images uploaded');
      if (onUploadSuccess) onUploadSuccess(res.data.data);
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-white">Asset Images</h3>
        <input type="file" multiple ref={fileInputRef} onChange={handleUpload} className="hidden" accept="image/*" />
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors font-medium border border-slate-700 disabled:opacity-50"
        >
          <FileUp className="w-4 h-4" /> Upload Images
        </button>
      </div>

      {images.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 bg-slate-900 rounded-lg border border-slate-800 border-dashed text-slate-500">
          <ImageIcon className="w-8 h-8 mb-2" />
          <p>No images uploaded yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {images.map((img, i) => (
            <div key={i} className="relative aspect-square bg-slate-900 rounded-lg overflow-hidden border border-slate-800 group">
              <img src={`http://localhost:5000${img}`} alt={`Asset ${i}`} className="w-full h-full object-cover" />
              {/* Future feature: delete image button overlay */}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
