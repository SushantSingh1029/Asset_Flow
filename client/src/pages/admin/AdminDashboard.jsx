import { useEffect, useState } from 'react';
import { Users, Building2, Tag } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import StatsCard from '../../components/ui/StatsCard';
import api from '../../api/axios';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ users: 0, departments: 0, categories: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [usersRes, deptsRes, catsRes] = await Promise.all([
          api.get('/users?limit=1'),
          api.get('/departments?limit=1'),
          api.get('/categories?limit=1')
        ]);
        
        setStats({
          users: usersRes.data.data.meta.total,
          departments: deptsRes.data.data.meta.total,
          categories: catsRes.data.data.meta.total
        });
      } catch (error) {
        console.error('Failed to fetch stats', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Admin Dashboard" 
        description="Overview of Master Data Management" 
      />
      
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
          <div className="h-32 bg-slate-800 rounded-xl"></div>
          <div className="h-32 bg-slate-800 rounded-xl"></div>
          <div className="h-32 bg-slate-800 rounded-xl"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatsCard 
            title="Total Users" 
            value={stats.users} 
            icon={<Users className="w-6 h-6" />} 
          />
          <StatsCard 
            title="Departments" 
            value={stats.departments} 
            icon={<Building2 className="w-6 h-6" />} 
          />
          <StatsCard 
            title="Categories" 
            value={stats.categories} 
            icon={<Tag className="w-6 h-6" />} 
          />
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
