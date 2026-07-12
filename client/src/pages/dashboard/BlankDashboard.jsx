const BlankDashboard = () => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">Overview of your enterprise assets</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-[var(--color-surface-dark)] p-6 rounded-xl border border-[var(--color-border-dark)] flex flex-col gap-2">
            <div className="h-4 w-24 bg-slate-700 rounded animate-pulse"></div>
            <div className="h-8 w-16 bg-slate-700 rounded animate-pulse mt-2"></div>
          </div>
        ))}
      </div>

      <div className="flex-1 bg-[var(--color-surface-dark)] p-6 rounded-xl border border-[var(--color-border-dark)] min-h-[400px] flex items-center justify-center">
        <p className="text-slate-500 font-medium">Dashboard Widgets Coming Soon</p>
      </div>
    </div>
  );
};

export default BlankDashboard;
