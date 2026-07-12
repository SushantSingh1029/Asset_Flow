import React, { useState, useEffect } from 'react';
import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';

// Setup localizer for date-fns
const locales = {
  'en-US': require('date-fns/locale/en-US'),
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const BookingCalendar = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/bookings?limit=100', { withCredentials: true });
      if (res.data.success) {
        // Map backend bookings to react-big-calendar event structure
        const mappedEvents = res.data.data.map(b => ({
          id: b._id,
          title: `${b.resource?.name || 'Resource'} - ${b.purpose}`,
          start: new Date(b.startTime),
          end: new Date(b.endTime),
          status: b.status,
          allData: b
        }));
        setEvents(mappedEvents);
      }
    } catch (err) {
      toast.error('Failed to load calendar events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const eventStyleGetter = (event) => {
    let backgroundColor = '#3b82f6'; // blue-500
    if (event.status === 'APPROVED' || event.status === 'CHECKED_IN') backgroundColor = '#10b981'; // green-500
    if (event.status === 'PENDING_APPROVAL') backgroundColor = '#f59e0b'; // amber-500
    if (event.status === 'REJECTED' || event.status === 'CANCELLED') backgroundColor = '#ef4444'; // red-500
    
    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: 0.9,
        color: 'white',
        border: '0px',
        display: 'block'
      }
    };
  };

  return (
    <div className="p-6 space-y-6 h-full min-h-screen">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Booking Calendar</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">View and manage resource reservations</p>
      </div>

      <Card className="h-[800px]">
        <CardContent className="p-4 h-full">
          {loading ? (
            <div className="w-full h-full animate-pulse bg-gray-100 dark:bg-gray-800 rounded-md"></div>
          ) : (
            <Calendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              style={{ height: '100%' }}
              eventPropGetter={eventStyleGetter}
              views={['month', 'week', 'day', 'agenda']}
              defaultView={Views.WEEK}
              onSelectEvent={event => alert(`Selected: ${event.title}`)} // We'll hook this up to a dialog
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BookingCalendar;
