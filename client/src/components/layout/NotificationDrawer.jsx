import React, { useEffect, useState } from 'react';
import { X, Check, Bell } from 'lucide-react';
import { useSocket } from '../../../context/SocketContext';
import api from '../../../api/axios';

const NotificationDrawer = ({ isOpen, onClose }) => {
  const { socket } = useSocket() || {};
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (isOpen) {
      api.get('/profile/notifications').then(res => {
        setNotifications(res.data.data.data || []);
      }).catch(console.error);
    }
  }, [isOpen]);

  useEffect(() => {
    if (socket) {
      const handleNewNotif = (notif) => {
        setNotifications(prev => [notif, ...prev]);
      };
      socket.on('NEW_NOTIFICATION', handleNewNotif);
      return () => socket.off('NEW_NOTIFICATION', handleNewNotif);
    }
  }, [socket]);

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/20 dark:bg-black/40 z-40 transition-opacity" onClick={onClose} />
      )}
      <div className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white dark:bg-gray-900 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col border-l border-gray-200 dark:border-gray-800 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-gray-500" />
            <h2 className="font-semibold text-gray-900 dark:text-white">Notifications</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="text-center text-gray-500 dark:text-gray-400 mt-10">No notifications</div>
          ) : (
            notifications.map(notif => (
              <div key={notif._id} className={`p-4 rounded-xl border ${notif.read ? 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 opacity-70' : 'bg-blue-50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/30 shadow-sm'}`}>
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-semibold text-sm text-gray-900 dark:text-white">{notif.title}</h4>
                  <span className="text-xs text-gray-500">{new Date(notif.createdAt).toLocaleTimeString()}</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{notif.message}</p>
              </div>
            ))
          )}
        </div>
        
        <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <button className="w-full py-2.5 flex items-center justify-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors border border-gray-300 dark:border-gray-600">
            <Check className="w-4 h-4" /> Mark all as read
          </button>
        </div>
      </div>
    </>
  );
};

export default NotificationDrawer;
