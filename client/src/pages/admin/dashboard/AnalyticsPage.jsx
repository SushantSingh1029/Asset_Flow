import React, { useState, useEffect } from 'react';
import PageHeader from '../../../components/ui/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, LineChart, Line, XAxis, YAxis, CartesianGrid, AreaChart, Area } from 'recharts';
import api from '../../../api/axios';

const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#64748b'];

const AnalyticsPage = () => {
  const [assetAnalytics, setAssetAnalytics] = useState(null);
  const [maintenanceAnalytics, setMaintenanceAnalytics] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/assets'),
      api.get('/dashboard/maintenance')
    ]).then(([resAssets, resMaint]) => {
      setAssetAnalytics(resAssets.data.data);
      setMaintenanceAnalytics(resMaint.data.data);
    });
  }, []);

  if (!assetAnalytics || !maintenanceAnalytics) return <div className="p-8 text-center">Loading Analytics...</div>;

  return (
    <div className="space-y-6">
      <PageHeader title="Advanced Analytics" description="Deep dive into enterprise metrics via Aggregation Pipelines" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Asset Value by Department</CardTitle></CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={assetAnalytics.deptValue} dataKey="totalValue" nameKey="department" cx="50%" cy="50%" innerRadius={80} outerRadius={120} label>
                  {assetAnalytics.deptValue.map((entry, index) => <Cell key={entry.department} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Maintenance Cost Over Time</CardTitle></CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={maintenanceAnalytics.costTimeline}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="_id" />
                <YAxis />
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                <Legend />
                <Area type="monotone" dataKey="estimatedCost" stroke="#94a3b8" fill="#e2e8f0" name="Estimated Cost" />
                <Area type="monotone" dataKey="totalCost" stroke="#ef4444" fill="#fee2e2" name="Actual Cost" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AnalyticsPage;
