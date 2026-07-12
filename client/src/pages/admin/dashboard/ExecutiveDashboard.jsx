import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../../components/ui/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { Monitor, Briefcase, Wrench, ShieldAlert, ArrowUpRight, Activity } from 'lucide-react';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';
import { useSocket } from '../../../context/SocketContext';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const KpiCard = ({ title, value, subtext, icon: Icon, color, onClick }) => (
  <Card className={`cursor-pointer transition-all hover:shadow-md border-${color}-100 dark:border-${color}-900/30`} onClick={onClick}>
    <CardContent className="p-5 flex items-center justify-between">
      <div>
        <p className={`text-sm font-medium text-${color}-600 dark:text-${color}-400 mb-1`}>{title}</p>
        <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{value}</h3>
        {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
      </div>
      <div className={`p-3 bg-${color}-500 text-white rounded-xl shadow-sm`}>
        <Icon size={24} />
      </div>
    </CardContent>
  </Card>
);

const ExecutiveDashboard = () => {
  const navigate = useNavigate();
  const { socket } = useSocket() || {};
  const [overview, setOverview] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [overviewRes, activityRes] = await Promise.all([
        api.get('/dashboard/overview'),
        api.get('/dashboard/activity?limit=5')
      ]);
      setOverview(overviewRes.data.data);
      setActivity(activityRes.data.data);
    } catch (err) {
      if (!silent) toast.error('Failed to load dashboard metrics');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (socket) {
      const handleUpdate = () => fetchData(true); // silent refetch
      
      socket.on('DASHBOARD_UPDATED', handleUpdate);
      socket.on('ACTIVITY_LOGGED', handleUpdate);

      return () => {
        socket.off('DASHBOARD_UPDATED', handleUpdate);
        socket.off('ACTIVITY_LOGGED', handleUpdate);
      };
    }
  }, [socket]);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading Executive Dashboard...</div>;
  }

  const { assets, allocations, audit } = overview || {};

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <PageHeader title="Executive Dashboard" description="Enterprise Overview & Real-time KPIs" />
        <div className="flex gap-2">
          <button onClick={() => navigate('/admin/assets/new')} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">Add Asset</button>
          <button onClick={() => navigate('/admin/analytics')} className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 text-sm font-medium flex items-center gap-2"><Activity size={16}/> Advanced Analytics</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard 
          title="Total Assets" 
          value={assets?.total || 0} 
          subtext={`$${(assets?.totalValue || 0).toLocaleString()}`} 
          icon={Monitor} 
          color="blue" 
          onClick={() => navigate('/admin/assets')}
        />
        <KpiCard 
          title="Allocation Rate" 
          value={`${allocations?.rate?.toFixed(1) || 0}%`} 
          subtext={`${allocations?.total || 0} Total Requests`} 
          icon={Briefcase} 
          color="indigo"
          onClick={() => navigate('/admin/allocations')}
        />
        <KpiCard 
          title="Under Maintenance" 
          value={assets?.maintenance || 0} 
          subtext="Requires Action" 
          icon={Wrench} 
          color="amber"
          onClick={() => navigate('/admin/maintenance/requests')}
        />
        <KpiCard 
          title="Audit Compliance" 
          value={`${audit?.avgCompliance?.toFixed(1) || 100}%`} 
          subtext={`${audit?.totalMissing || 0} Missing Assets`} 
          icon={ShieldAlert} 
          color={audit?.avgCompliance > 95 ? 'emerald' : 'red'}
          onClick={() => navigate('/admin/audit')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Asset Status Overview</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'Available', count: assets?.available || 0 },
                { name: 'Allocated', count: assets?.allocated || 0 },
                { name: 'Maintenance', count: assets?.maintenance || 0 },
                { name: 'Damaged', count: assets?.damaged || 0 },
                { name: 'Lost', count: assets?.lost || 0 }
              ]}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} onClick={(data) => navigate(`/admin/assets?status=${data.name.toUpperCase()}`)} className="cursor-pointer" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Enterprise Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activity.map(act => (
                <div key={act._id} className="flex gap-3 text-sm">
                  <div className="w-2 h-2 mt-1.5 rounded-full bg-blue-500 shrink-0" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">{act.details}</p>
                    <p className="text-gray-500 text-xs">{new Date(act.createdAt).toLocaleString()} by {act.user?.firstName || 'System'}</p>
                  </div>
                </div>
              ))}
              {activity.length === 0 && <p className="text-gray-500 text-sm">No recent activity</p>}
            </div>
            <button className="w-full mt-4 py-2 text-sm text-blue-600 font-medium hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition flex items-center justify-center gap-1">
              View All Logs <ArrowUpRight size={16} />
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ExecutiveDashboard;
