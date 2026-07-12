import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Wrench, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import api from '../../../api/axios';
import PageHeader from '../../../components/ui/PageHeader';

const MaintenanceDashboard = () => {
  const [stats, setStats] = useState({
    activeRequests: 0,
    openWorkOrders: 0,
    overdue: 0,
    completedThisMonth: 0
  });

  const costData = [
    { name: 'Jan', estimated: 4000, actual: 2400 },
    { name: 'Feb', estimated: 3000, actual: 1398 },
    { name: 'Mar', estimated: 2000, actual: 9800 },
    { name: 'Apr', estimated: 2780, actual: 3908 },
    { name: 'May', estimated: 1890, actual: 4800 },
    { name: 'Jun', estimated: 2390, actual: 3800 },
  ];

  const workloadData = [
    { name: 'John Doe', tickets: 4 },
    { name: 'Jane Smith', tickets: 2 },
    { name: 'Mike Ross', tickets: 6 },
    { name: 'Sarah Connor', tickets: 1 }
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Maintenance Dashboard" description="Overview of facility and asset maintenance operations" />
      
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900/30">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-blue-500 rounded-lg text-white"><Wrench size={20} /></div>
            <div>
              <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">Active Requests</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">12</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-900/30">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-amber-500 rounded-lg text-white"><Clock size={20} /></div>
            <div>
              <p className="text-sm text-amber-600 dark:text-amber-400 font-medium">Open Work Orders</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">8</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/30">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-red-500 rounded-lg text-white"><AlertTriangle size={20} /></div>
            <div>
              <p className="text-sm text-red-600 dark:text-red-400 font-medium">Overdue Tasks</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">3</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-900/30">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-green-500 rounded-lg text-white"><CheckCircle2 size={20} /></div>
            <div>
              <p className="text-sm text-green-600 dark:text-green-400 font-medium">Completed (Month)</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">45</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cost Analytics */}
        <Card>
          <CardHeader>
            <CardTitle>Maintenance Cost Analytics</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={costData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }} />
                <Line type="monotone" dataKey="actual" stroke="#3b82f6" strokeWidth={3} name="Actual Cost ($)" />
                <Line type="monotone" dataKey="estimated" stroke="#10b981" strokeWidth={3} strokeDasharray="5 5" name="Estimated Cost ($)" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Workload */}
        <Card>
          <CardHeader>
            <CardTitle>Technician Workload</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={workloadData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                <XAxis type="number" stroke="#9ca3af" />
                <YAxis dataKey="name" type="category" stroke="#9ca3af" width={100} />
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }} />
                <Bar dataKey="tickets" fill="#6366f1" radius={[0, 4, 4, 0]} name="Active Tickets" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MaintenanceDashboard;
