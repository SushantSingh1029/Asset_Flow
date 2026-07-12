import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import ErrorBoundary from './components/layout/ErrorBoundary';

// Layouts & Routes
import DashboardLayout from './layouts/DashboardLayout';
import PublicRoute from './components/common/PublicRoute';
import ProtectedRoute from './components/common/ProtectedRoute';

// Lazy loaded pages
const Login = lazy(() => import('./pages/auth/Login'));
const Signup = lazy(() => import('./pages/auth/Signup'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const BlankDashboard = lazy(() => import('./pages/dashboard/BlankDashboard'));
const Users = lazy(() => import('./pages/admin/Users'));
const Departments = lazy(() => import('./pages/admin/Departments'));
const Categories = lazy(() => import('./pages/admin/Categories'));
const Resources = lazy(() => import('./pages/admin/resources/Resources'));
const BookingCalendar = lazy(() => import('./pages/admin/bookings/BookingCalendar'));
const Bookings = lazy(() => import('./pages/admin/bookings/Bookings'));
const ExecutiveDashboard = lazy(() => import('./pages/admin/dashboard/ExecutiveDashboard'));
const AnalyticsPage = lazy(() => import('./pages/admin/dashboard/AnalyticsPage'));
const MaintenanceDashboard = lazy(() => import('./pages/admin/maintenance/MaintenanceDashboard'));
const MaintenanceRequests = lazy(() => import('./pages/admin/maintenance/MaintenanceRequests'));
const KanbanBoard = lazy(() => import('./pages/admin/maintenance/KanbanBoard'));
const Technicians = lazy(() => import('./pages/admin/maintenance/Technicians'));
const AuditDashboard = lazy(() => import('./pages/admin/audit/AuditDashboard'));
const AuditCampaigns = lazy(() => import('./pages/admin/audit/AuditCampaigns'));
const AuditVerification = lazy(() => import('./pages/admin/audit/AuditVerification'));
const AssetList = lazy(() => import('./pages/admin/assets/AssetList'));
const AssetForm = lazy(() => import('./pages/admin/assets/AssetForm'));
const AssetDetails = lazy(() => import('./pages/admin/assets/AssetDetails'));
const ApprovalQueue = lazy(() => import('./pages/admin/assets/ApprovalQueue'));
const Returns = lazy(() => import('./pages/admin/assets/Returns'));
const Profile = lazy(() => import('./pages/admin/Profile'));
const Settings = lazy(() => import('./pages/admin/Settings'));
const Forbidden = lazy(() => import('./pages/Forbidden'));
const NotFound = lazy(() => import('./pages/NotFound'));

const Loader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
  </div>
);

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <SocketProvider>
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
              <Toaster 
                position="top-right"
                toastOptions={{
                  style: {
                    background: '#1e293b',
                    color: '#f8fafc',
                    border: '1px solid #334155',
                  }
                }}
              />
              <Routes>
                {/* Public Routes */}
                <Route element={<PublicRoute />}>
                  <Route path="/login" element={<Suspense fallback={<Loader />}><Login /></Suspense>} />
                  <Route path="/signup" element={<Suspense fallback={<Loader />}><Signup /></Suspense>} />
                </Route>

                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>
                  <Route element={<DashboardLayout />}>
                    <Route path="/" element={<Suspense fallback={<Loader />}><BlankDashboard /></Suspense>} />
                    
                    {/* Admin Routes */}
                    <Route path="/admin" element={<Suspense fallback={<Loader />}><AdminDashboard /></Suspense>} />
                    <Route path="users" element={<Suspense fallback={<Loader />}><Users /></Suspense>} />
                    
                    <Route path="dashboard" element={<Suspense fallback={<Loader />}><ExecutiveDashboard /></Suspense>} />
                    <Route path="analytics" element={<Suspense fallback={<Loader />}><AnalyticsPage /></Suspense>} />
                    
                    <Route path="departments" element={<Suspense fallback={<Loader />}><Departments /></Suspense>} />
                    <Route path="categories" element={<Suspense fallback={<Loader />}><Categories /></Suspense>} />

                    <Route path="resources" element={<Suspense fallback={<Loader />}><Resources /></Suspense>} />
                    <Route path="booking-calendar" element={<Suspense fallback={<Loader />}><BookingCalendar /></Suspense>} />
                    <Route path="bookings" element={<Suspense fallback={<Loader />}><Bookings /></Suspense>} />

                    <Route path="maintenance" element={<Suspense fallback={<Loader />}><MaintenanceDashboard /></Suspense>} />
                    <Route path="maintenance/requests" element={<Suspense fallback={<Loader />}><MaintenanceRequests /></Suspense>} />
                    <Route path="maintenance/kanban" element={<Suspense fallback={<Loader />}><KanbanBoard /></Suspense>} />
                    <Route path="technicians" element={<Suspense fallback={<Loader />}><Technicians /></Suspense>} />

                    <Route path="audit" element={<Suspense fallback={<Loader />}><AuditDashboard /></Suspense>} />
                    <Route path="audit/campaigns" element={<Suspense fallback={<Loader />}><AuditCampaigns /></Suspense>} />
                    <Route path="audit/verification" element={<Suspense fallback={<Loader />}><AuditVerification /></Suspense>} />
                    
                    <Route path="/admin/assets" element={<Suspense fallback={<Loader />}><AssetList /></Suspense>} />
                    <Route path="/admin/assets/new" element={<Suspense fallback={<Loader />}><AssetForm /></Suspense>} />
                    <Route path="/admin/assets/:id" element={<Suspense fallback={<Loader />}><AssetDetails /></Suspense>} />
                    <Route path="/admin/assets/:id/edit" element={<Suspense fallback={<Loader />}><AssetForm /></Suspense>} />
                    
                    <Route path="/admin/approvals" element={<Suspense fallback={<Loader />}><ApprovalQueue /></Suspense>} />
                    <Route path="/admin/returns" element={<Suspense fallback={<Loader />}><Returns /></Suspense>} />

                    <Route path="/profile" element={<Suspense fallback={<Loader />}><Profile /></Suspense>} />
                    <Route path="/settings" element={<Suspense fallback={<Loader />}><Settings /></Suspense>} />
                  </Route>
                </Route>

                {/* Error Routes */}
                <Route path="/forbidden" element={<Suspense fallback={<Loader />}><Forbidden /></Suspense>} />
                <Route path="*" element={<Suspense fallback={<Loader />}><NotFound /></Suspense>} />
              </Routes>
            </div>
          </SocketProvider>
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
