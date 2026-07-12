import { ChevronDown, ChevronUp } from 'lucide-react';

const DataTable = ({ columns, data, onSort, sortField, sortOrder, isLoading, renderActions }) => {
  if (isLoading) {
    return (
      <div className="w-full h-64 flex items-center justify-center bg-[var(--color-surface-dark)] border border-slate-800 rounded-lg">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="w-full p-8 text-center bg-[var(--color-surface-dark)] border border-slate-800 rounded-lg text-slate-400">
        No records found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto bg-[var(--color-surface-dark)] border border-slate-800 rounded-lg">
      <table className="w-full text-sm text-left text-slate-300">
        <thead className="text-xs uppercase bg-slate-900 text-slate-400 border-b border-slate-800">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={`px-6 py-4 ${col.sortable ? 'cursor-pointer hover:text-white transition-colors' : ''}`}
                onClick={() => col.sortable && onSort(col.key)}
              >
                <div className="flex items-center gap-2">
                  {col.label}
                  {col.sortable && sortField === col.key && (
                    sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </th>
            ))}
            {renderActions && (
              <th scope="col" className="px-6 py-4 text-right">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={row._id || index} className="border-b border-slate-800 hover:bg-slate-800/50 transition-colors">
              {columns.map((col) => (
                <td key={col.key} className="px-6 py-4">
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
              {renderActions && (
                <td className="px-6 py-4 text-right">
                  {renderActions(row)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
