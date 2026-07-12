import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, FileText, Calendar, Box, Activity, ShieldAlert } from 'lucide-react';
import PageHeader from '../../../components/ui/PageHeader';
import AssetStatusBadge from '../../../components/ui/AssetStatusBadge';
import ConditionBadge from '../../../components/ui/ConditionBadge';
import Timeline from '../../../components/ui/Timeline';
import QRCodeViewer from '../../../components/ui/QRCodeViewer';
import { DocumentUploader, ImageGallery } from '../../../components/ui/AssetMedia';
import api from '../../../api/axios';

const AssetDetails = () => {
  const { id } = useParams();
  const [asset, setAsset] = useState(null);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  const fetchAsset = async () => {
    try {
      const res = await api.get(`/assets/${id}`);
      setAsset(res.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await api.get(`/assets/${id}/history`);
      setHistory(res.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchAsset();
    fetchHistory();
  }, [id]);

  if (!asset) return <div className="p-8 text-center text-slate-400">Loading asset details...</div>;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'history', label: 'History & Timeline' },
    { id: 'media', label: 'Images & Documents' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/admin/assets" className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <PageHeader 
          title={asset.name} 
          description={`Asset ID: ${asset.assetId}`} 
          action={<AssetStatusBadge status={asset.status} />}
        />
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-800">
        <nav className="-mb-px flex space-x-8">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-500'
                  : 'border-transparent text-slate-400 hover:text-slate-300 hover:border-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="py-4">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[var(--color-surface-dark)] rounded-xl border border-slate-800 p-6">
                <h3 className="text-lg font-medium text-white mb-4">Specifications</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4">
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Category</p>
                    <p className="text-white font-medium">{asset.category?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Department</p>
                    <p className="text-white font-medium">{asset.department?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Condition</p>
                    <ConditionBadge condition={asset.condition} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Serial Number</p>
                    <p className="text-white font-medium">{asset.serialNumber || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Manufacturer</p>
                    <p className="text-white font-medium">{asset.manufacturer || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Location</p>
                    <p className="text-white font-medium">{asset.location || 'N/A'}</p>
                  </div>
                </div>
              </div>

              <div className="bg-[var(--color-surface-dark)] rounded-xl border border-slate-800 p-6">
                <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-blue-500" /> Lifecycle & Warranty
                </h3>
                <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Purchase Date</p>
                    <p className="text-white font-medium">{asset.purchaseDate ? new Date(asset.purchaseDate).toLocaleDateString() : 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Warranty Expiry</p>
                    <p className={`font-medium ${asset.daysToWarrantyExpiry < 30 ? 'text-red-400' : 'text-white'}`}>
                      {asset.warrantyExpiry ? new Date(asset.warrantyExpiry).toLocaleDateString() : 'N/A'}
                      {asset.daysToWarrantyExpiry !== undefined && (
                        <span className="ml-2 text-xs opacity-70">
                          ({asset.daysToWarrantyExpiry > 0 ? `${asset.daysToWarrantyExpiry} days left` : 'Expired'})
                        </span>
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Asset Age</p>
                    <p className="text-white font-medium">{asset.ageInDays ? `${Math.floor(asset.ageInDays / 365)} years, ${asset.ageInDays % 365} days` : 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Purchase Cost</p>
                    <p className="text-white font-medium">{asset.purchaseCost ? `$${asset.purchaseCost}` : 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <QRCodeViewer qrCodeUrl={asset.qrCode} assetId={asset.assetId} />
              
              <div className="bg-[var(--color-surface-dark)] rounded-xl border border-slate-800 p-6">
                <h3 className="text-lg font-medium text-white mb-4">Current Assignment</h3>
                {asset.currentHolder ? (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                      {asset.currentHolder.firstName?.[0]}
                    </div>
                    <div>
                      <p className="text-white font-medium">{asset.currentHolder.firstName} {asset.currentHolder.lastName}</p>
                      <p className="text-sm text-slate-400">{asset.currentHolder.email}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-400 text-sm">Asset is currently not assigned to anyone.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="bg-[var(--color-surface-dark)] rounded-xl border border-slate-800 p-6">
            <Timeline events={history} />
          </div>
        )}

        {activeTab === 'media' && (
          <div className="space-y-6">
            <div className="bg-[var(--color-surface-dark)] rounded-xl border border-slate-800 p-6">
              <ImageGallery assetId={id} images={asset.images} onUploadSuccess={(updatedAsset) => setAsset(updatedAsset)} />
            </div>
            
            <div className="bg-[var(--color-surface-dark)] rounded-xl border border-slate-800 p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-white">Documents</h3>
                <DocumentUploader assetId={id} onUploadSuccess={(updatedAsset) => setAsset(updatedAsset)} />
              </div>
              
              {asset.documents?.length === 0 ? (
                <p className="text-slate-500 text-sm py-4">No documents uploaded.</p>
              ) : (
                <ul className="divide-y divide-slate-800">
                  {asset.documents?.map((doc, i) => (
                    <li key={i} className="py-3 flex items-center justify-between">
                      <div className="flex items-center gap-3 text-slate-300">
                        <FileText className="w-5 h-5 text-blue-500" />
                        <span className="text-sm">{doc.split('/').pop()}</span>
                      </div>
                      <a href={`http://localhost:5000${doc}`} target="_blank" rel="noreferrer" className="text-sm text-blue-500 hover:underline">Download</a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssetDetails;
