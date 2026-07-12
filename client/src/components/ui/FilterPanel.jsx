const FilterPanel = ({ filters, onFilterChange }) => {
  return (
    <div className="flex flex-wrap gap-4 items-center mb-6">
      {filters.map((filter) => (
        <div key={filter.key} className="flex items-center">
          <select
            value={filter.value}
            onChange={(e) => onFilterChange(filter.key, e.target.value)}
            className="bg-slate-900 border border-slate-700 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 outline-none"
          >
            <option value="">{filter.label}</option>
            {filter.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
};

export default FilterPanel;
