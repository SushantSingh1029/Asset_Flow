import React, { useState } from 'react';
import { Bell, User, Menu } from 'lucide-react';
import { useSocket } from '../../../context/SocketContext';
import NotificationDrawer from './NotificationDrawer';

const Topbar = ({ toggleSidebar }) => {
  const { onlineUsers, isConnected } = useSocket() || {};
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 lg:px-8 z-10 sticky top-0 transition-colors">
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleSidebar}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg lg:hidden transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>
          
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
              {isConnected ? `${onlineUsers} Online` : 'Disconnected'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 lg:gap-6">
          <button 
            className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
            onClick={() => setDrawerOpen(true)}
          >
            <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            {isConnected && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-gray-900 animate-pulse"></span>
            )}
          </button>
          
          <div className="h-8 w-px bg-gray-200 dark:bg-gray-700 hidden sm:block"></div>
          
          <div className="flex items-center gap-3 cursor-pointer group">
            <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center border border-blue-200 dark:border-blue-800">
              <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>
      </header>

      <NotificationDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
};

export default Topbar;
