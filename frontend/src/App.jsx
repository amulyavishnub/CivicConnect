import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/layout/ProtectedRoute';

import LandingPage from './pages/public/LandingPage';
import AboutPage from './pages/public/AboutPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import PublicMapPage from './pages/public/PublicMapPage';
import TrackComplaintPage from './pages/public/TrackComplaintPage';

import CitizenDashboard from './pages/citizen/CitizenDashboard';
import ReportIssuePage from './pages/citizen/ReportIssuePage';
import MyComplaintsPage from './pages/citizen/MyComplaintsPage';

import AuthorityDashboard from './pages/authority/AuthorityDashboard';

import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagementPage from './pages/admin/UserManagementPage';
import DepartmentManagementPage from './pages/admin/DepartmentManagementPage';
import ComplaintManagementPage from './pages/admin/ComplaintManagementPage';
import AnalyticsReportsPage from './pages/admin/AnalyticsReportsPage';

import ComplaintDetailsPage from './pages/shared/ComplaintDetailsPage';
import NotificationsPage from './pages/shared/NotificationsPage';
import ProfilePage from './pages/shared/ProfilePage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/map" element={<PublicMapPage />} />
          <Route path="/track" element={<TrackComplaintPage />} />
          <Route path="/track/:complaintId" element={<TrackComplaintPage />} />

          {/* Citizen Portal */}
          <Route
            path="/citizen/dashboard"
            element={
              <ProtectedRoute roles={['citizen']}>
                <CitizenDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen/report"
            element={
              <ProtectedRoute roles={['citizen', 'admin']}>
                <ReportIssuePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen/complaints"
            element={
              <ProtectedRoute roles={['citizen']}>
                <MyComplaintsPage />
              </ProtectedRoute>
            }
          />

          {/* Municipal Authority Portal */}
          <Route
            path="/authority/dashboard"
            element={
              <ProtectedRoute roles={['authority']}>
                <AuthorityDashboard />
              </ProtectedRoute>
            }
          />

          {/* Administrator Console */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={['admin']}>
                <UserManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/departments"
            element={
              <ProtectedRoute roles={['admin']}>
                <DepartmentManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/complaints"
            element={
              <ProtectedRoute roles={['admin']}>
                <ComplaintManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute roles={['admin']}>
                <AnalyticsReportsPage />
              </ProtectedRoute>
            }
          />

          {/* Shared Authenticated Pages */}
          <Route
            path="/complaints/:id"
            element={
              <ProtectedRoute roles={['citizen', 'authority', 'admin']}>
                <ComplaintDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute roles={['citizen', 'authority', 'admin']}>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute roles={['citizen', 'authority', 'admin']}>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
