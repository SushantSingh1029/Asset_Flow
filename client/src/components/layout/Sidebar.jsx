import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Box, Settings, LogOut, ListPlus, ArrowLeftRight, CalendarDays, Building2, Package2, CheckCircle2, Target, LineChart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = ({ isOpen, setSidebarOpen }) => {
  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    {
      title: 'Analytics & Reporting',
      items: [
        { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Analytics', path: '/admin/analytics', icon: LineChart }
      ]
    },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Departments', path: '/admin/departments', icon: Box },
    {
      title: 'Asset Lifecycle',
      items: [
        { name: 'Directory', path: '/admin/assets', icon: Package2 },
        { name: 'Approvals', path: '/admin/assets/approvals', icon: CheckCircle2 },
        { name: 'Returns', path: '/admin/assets/returns', icon: ArrowLeftRight }
      ]
    },
    {
      title: 'Reservations',
      items: [
        { name: 'Calendar', path: '/admin/booking-calendar', icon: CalendarDays },
        { name: 'Bookings', path: '/admin/bookings', icon: ListPlus },
        { name: 'Resources', path: '/admin/resources', icon: Building2 }
      ]
    },
    {
      title: 'Maintenance',
      items: [
        { name: 'Dashboard', path: '/admin/maintenance', icon: LayoutDashboard },
        { name: 'Requests', path: '/admin/maintenance/requests', icon: ListPlus },
        { name: 'Work Orders', path: '/admin/maintenance/kanban', icon: Box },
        { name: 'Technicians', path: '/admin/technicians', icon: Users }
      ]
    },
    {
      title: 'Audit & Verification',
      items: [
        { name: 'Dashboard', path: '/admin/audit', icon: LayoutDashboard },
        { name: 'Campaigns', path: '/admin/audit/campaigns', icon: Box },
        { name: 'Scan Asset', path: '/admin/audit/verification', icon: Target }
      ]
    },
    { name: 'Profile', path: '/profile', icon: Users },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ width: isOpen ? 240 : 80, x: 0 }}
        className={`fixed lg:static top-0 left-0 z-40 h-screen bg-[var(--color-surface-dark)] border-r border-[var(--color-border-dark)] flex flex-col transition-all duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-16 flex items-center justify-center border-b border-[var(--color-border-dark)] px-4">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-2 shrink-0">
            <span className="text-white font-bold text-xl">A</span>
          </div>
          {isOpen && <span className="text-white font-semibold text-lg whitespace-nowrap overflow-hidden">AssetFlow</span>}
        </div>

        <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-2 px-3">
          {navItems.map((item, idx) => {
            if (item.title && item.items) {
              return (
                <div key={idx} className="mb-2">
                  {isOpen && <div className="px-3 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">{item.title}</div>}
                  <div className="space-y-1">
                    {item.items.map((subItem) => (
                      <NavLink
                        key={subItem.path}
                        to={subItem.path}
                        className={({ isActive }) => `
                          flex items-center px-3 py-2.5 rounded-lg transition-colors group
                          ${isActive 
                            ? 'bg-blue-600/10 text-blue-500' 
                            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                          }
                        `}
                        title={!isOpen ? subItem.name : undefined}
                      >
                        <subItem.icon className="w-5 h-5 shrink-0" />
                        {isOpen && <span className="ml-3 font-medium whitespace-nowrap">{subItem.name}</span>}
                      </NavLink>
                    ))}
                  </div>
                </div>
              );
            }

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `
                  flex items-center px-3 py-2.5 rounded-lg transition-colors group
                  ${isActive 
                    ? 'bg-blue-600/10 text-blue-500' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }
                `}
                title={!isOpen ? item.name : undefined}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                {isOpen && <span className="ml-3 font-medium whitespace-nowrap">{item.name}</span>}
              </NavLink>
            );
          })}
        </div>

        <div className="p-4 border-t border-[var(--color-border-dark)]">
          <button className="flex items-center w-full px-3 py-2.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-red-400 transition-colors group">
            <LogOut className="w-5 h-5 shrink-0" />
            {isOpen && <span className="ml-3 font-medium whitespace-nowrap">Logout</span>}
          </button>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;
