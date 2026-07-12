const AssetStatusBadge = ({ status }) => {
  const getStyle = () => {
    switch (status) {
      case 'AVAILABLE': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'ALLOCATED': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'RESERVED': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'MAINTENANCE': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 'LOST': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'DAMAGED': return 'bg-red-900/20 text-red-500 border-red-900/30';
      case 'DISPOSED': return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStyle()}`}>
      {status}
    </span>
  );
};

export default AssetStatusBadge;
