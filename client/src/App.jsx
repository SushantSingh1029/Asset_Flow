import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Layouts & Routes
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import PublicRoute from './components/common/PublicRoute';

// Pages
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import BlankDashboard from './pages/dashboard/BlankDashboard';
import NotFound from './pages/NotFound';
import Forbidden from './pages/Forbidden';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import Users from './pages/admin/Users';
import Departments from './pages/admin/Departments';
import Categories from './pages/admin/Categories';
import Profile from './pages/admin/Profile';
import Settings from './pages/admin/Settings';

// Asset Pages
import AssetList from './pages/admin/assets/AssetList';
import AssetForm from './pages/admin/assets/AssetForm';
import AssetDetails from './pages/admin/assets/AssetDetails';
import ApprovalQueue from './pages/admin/assets/ApprovalQueue';
import Returns from './pages/admin/assets/Returns';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<BlankDashboard />} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<Users />} />
            <Route path="/admin/departments" element={<Departments />} />
            <Route path="/admin/categories" element={<Categories />} />
            
            <Route path="/admin/assets" element={<AssetList />} />
            <Route path="/admin/assets/new" element={<AssetForm />} />
            <Route path="/admin/assets/:id" element={<AssetDetails />} />
            <Route path="/admin/assets/:id/edit" element={<AssetForm />} />
            
            <Route path="/admin/approvals" element={<ApprovalQueue />} />
            <Route path="/admin/returns" element={<Returns />} />

            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>

        {/* Error Routes */}
        <Route path="/forbidden" element={<Forbidden />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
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
    </Router>
  );
}

export default App;
