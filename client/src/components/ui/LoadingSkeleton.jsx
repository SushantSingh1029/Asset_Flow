const LoadingSkeleton = ({ rows = 5 }) => {
  return (
    <div className="animate-pulse space-y-4 w-full">
      <div className="h-10 bg-slate-800 rounded w-full mb-6"></div>
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="flex gap-4">
          <div className="h-16 bg-slate-800 rounded w-1/4"></div>
          <div className="h-16 bg-slate-800 rounded w-1/4"></div>
          <div className="h-16 bg-slate-800 rounded w-1/4"></div>
          <div className="h-16 bg-slate-800 rounded w-1/4"></div>
        </div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
