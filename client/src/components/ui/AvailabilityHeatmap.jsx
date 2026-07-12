import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { BarChart3 } from 'lucide-react';

// Heatmap generator (Dummy data for presentation logic)
const AvailabilityHeatmap = () => {
  const hours = Array.from({ length: 9 }, (_, i) => i + 9); // 9am to 5pm
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

  const getHeatColor = (val) => {
    if (val < 20) return 'bg-green-100 dark:bg-green-900/30';
    if (val < 60) return 'bg-yellow-100 dark:bg-yellow-900/30';
    if (val < 90) return 'bg-orange-100 dark:bg-orange-900/30';
    return 'bg-red-100 dark:bg-red-900/30';
  };

  return (
    <Card>
      <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800">
        <CardTitle className="text-lg flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-500" />
          Resource Availability Heatmap
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 overflow-x-auto">
        <div className="min-w-[400px]">
          <div className="grid grid-cols-10 gap-1 mb-2">
            <div className="col-span-1"></div>
            {hours.map(h => (
              <div key={h} className="text-xs text-center text-gray-500">{h}:00</div>
            ))}
          </div>
          
          <div className="space-y-1.5">
            {days.map(day => (
              <div key={day} className="grid grid-cols-10 gap-1 items-center">
                <div className="text-xs font-medium text-gray-600 dark:text-gray-400">{day}</div>
                {hours.map(h => {
                  // Simulate realistic usage clustering
                  const utilization = Math.floor(Math.random() * (h >= 11 && h <= 15 ? 100 : 50));
                  return (
                    <div 
                      key={`${day}-${h}`} 
                      className={`h-6 rounded flex items-center justify-center text-[10px] ${getHeatColor(utilization)}`}
                      title={`${utilization}% Booked`}
                    >
                      {utilization > 50 && <span className="opacity-0 hover:opacity-100">{utilization}%</span>}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-4 text-xs text-gray-500 justify-center">
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-green-100 dark:bg-green-900/30"></div> Low</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-yellow-100 dark:bg-yellow-900/30"></div> Med</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-red-100 dark:bg-red-900/30"></div> High</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AvailabilityHeatmap;
