const ConditionBadge = ({ condition }) => {
  const getStyle = () => {
    switch (condition) {
      case 'EXCELLENT': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'GOOD': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'FAIR': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'POOR': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 'DAMAGED': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStyle()}`}>
      {condition}
    </span>
  );
};

export default ConditionBadge;
