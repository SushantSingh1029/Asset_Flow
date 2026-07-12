import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Search, Filter, Plus, Calendar, Settings, Clock, Users } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../../context/AuthContext';
import { toast } from 'react-hot-toast';
import BookingDialog from '../../../components/ui/BookingDialog';

const Resources = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResource, setSelectedResource] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { user } = useAuth();
  
  const fetchResources = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/booking-resources', { withCredentials: true });
      if (res.data.success) {
        setResources(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to load resources');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Booking Resources</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage meeting rooms, vehicles, and equipment</p>
        </div>
        
        {(user?.role === 'Admin' || user?.role === 'Asset Manager') && (
          <Button className="flex items-center gap-2">
            <Plus size={16} /> Add Resource
          </Button>
        )}
      </div>

      {/* Grid of Resources */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {loading ? (
          // Skeleton
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse bg-white dark:bg-gray-800 rounded-lg h-64 border border-gray-200 dark:border-gray-700"></div>
          ))
        ) : resources.length > 0 ? (
          resources.map(resource => (
            <Card key={resource._id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{resource.name}</CardTitle>
                    <p className="text-sm text-gray-500">{resource.resourceId}</p>
                  </div>
                  <Badge variant={resource.status === 'ACTIVE' ? 'success' : 'secondary'}>
                    {resource.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-4 space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                  <Settings size={14} className="text-gray-400" />
                  <span>{resource.type.replace('_', ' ')}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                  <Users size={14} className="text-gray-400" />
                  <span>Capacity: {resource.capacity}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                  <Clock size={14} className="text-gray-400" />
                  <span>{resource.workingHours?.start} - {resource.workingHours?.end}</span>
                </div>
                
                <div className="pt-3 flex gap-2">
                  <Button variant="outline" size="sm" className="w-full flex items-center gap-1" onClick={() => { setSelectedResource(resource); setIsDialogOpen(true); }}>
                    <Calendar size={14} /> Book Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-gray-500">
            No resources found.
          </div>
        )}
      </div>

      <BookingDialog 
        isOpen={isDialogOpen} 
        onClose={() => setIsDialogOpen(false)} 
        selectedResource={selectedResource}
      />
    </div>
  );
};

export default Resources;
