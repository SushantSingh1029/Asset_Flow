const StatsCard = ({ title, value, icon, trend, trendValue }) => {
  return (
    <div className="bg-[var(--color-surface-dark)] p-6 rounded-xl border border-[var(--color-border-dark)]">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-slate-400 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-white">{value}</h3>
        </div>
        <div className="p-3 bg-slate-800/50 rounded-lg text-blue-500">
          {icon}
        </div>
      </div>
      {(trend || trendValue) && (
        <div className="mt-4 flex items-center text-sm">
          <span className={trend === 'up' ? 'text-green-500' : 'text-red-500'}>
            {trendValue}
          </span>
          <span className="text-slate-500 ml-2">vs last month</span>
        </div>
      )}
    </div>
  );
};

export default StatsCard;
