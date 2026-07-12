import { format } from 'date-fns';
import { Circle, User, Settings, Info } from 'lucide-react';

const Timeline = ({ events }) => {
  if (!events || events.length === 0) {
    return <div className="text-slate-400 p-4">No history available for this asset.</div>;
  }

  const getIcon = (action) => {
    switch(action) {
      case 'CREATED': return <Info className="w-4 h-4 text-green-500" />;
      case 'UPDATED': return <Settings className="w-4 h-4 text-blue-500" />;
      case 'STATUS_CHANGED': return <Circle className="w-4 h-4 text-yellow-500" />;
      default: return <Circle className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="flow-root">
      <ul role="list" className="-mb-8">
        {events.map((event, eventIdx) => (
          <li key={event._id || eventIdx}>
            <div className="relative pb-8">
              {eventIdx !== events.length - 1 ? (
                <span className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-slate-800" aria-hidden="true" />
              ) : null}
              <div className="relative flex space-x-3">
                <div>
                  <span className="h-8 w-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center ring-8 ring-[var(--color-surface-dark)]">
                    {getIcon(event.action)}
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                  <div>
                    <p className="text-sm text-slate-300">
                      <span className="font-medium text-white mr-2">{event.action}</span>
                      {event.remarks}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {event.performedBy?.firstName} {event.performedBy?.lastName}
                    </p>
                  </div>
                  <div className="whitespace-nowrap text-right text-xs text-slate-500">
                    <time dateTime={event.createdAt}>{format(new Date(event.createdAt), 'MMM d, yyyy HH:mm')}</time>
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Timeline;
