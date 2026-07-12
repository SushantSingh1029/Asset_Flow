import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { Calendar, Clock } from 'lucide-react';
import axios from 'axios';
import { format, isToday, isTomorrow } from 'date-fns';

const UpcomingBookingWidget = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUpcoming = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/bookings?status=APPROVED,CHECKED_IN&limit=5', { withCredentials: true });
        if (res.data.success) {
          setBookings(res.data.data.filter(b => new Date(b.startTime) > new Date()).slice(0, 5));
        }
      } catch (error) {
        console.error('Failed to load upcoming bookings', error);
      } finally {
        setLoading(false);
      }
    };
    fetchUpcoming();
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    if (isToday(date)) return `Today at ${format(date, 'h:mm a')}`;
    if (isTomorrow(date)) return `Tomorrow at ${format(date, 'h:mm a')}`;
    return format(date, 'MMM d, h:mm a');
  };

  return (
    <Card>
      <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800">
        <CardTitle className="text-lg flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-500" />
          Upcoming Bookings
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse bg-gray-100 dark:bg-gray-800 h-12 rounded-lg"></div>
            ))}
          </div>
        ) : bookings.length > 0 ? (
          bookings.map(booking => (
            <div key={booking._id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
              <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg mt-0.5">
                <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">{booking.purpose}</h4>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 flex flex-col">
                  <span>{booking.resource?.name || 'Unknown Resource'}</span>
                  <span className="text-blue-500 font-medium">{formatDate(booking.startTime)}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-6 text-sm text-gray-500">
            No upcoming bookings
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default UpcomingBookingWidget;
