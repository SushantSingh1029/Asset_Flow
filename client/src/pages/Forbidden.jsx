import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

const Forbidden = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[var(--color-background-dark)] text-center px-4">
      <ShieldAlert className="w-24 h-24 text-red-500 mb-6" />
      <h1 className="text-5xl font-bold text-white mb-4">403</h1>
      <h2 className="text-2xl font-semibold text-slate-300 mb-6">Access Forbidden</h2>
      <p className="text-slate-400 mb-8 max-w-md">
        You do not have the required permissions to view this page.
      </p>
      <Link 
        to="/" 
        className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
      >
        Back to Dashboard
      </Link>
    </div>
  );
};

export default Forbidden;
