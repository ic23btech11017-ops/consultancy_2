import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './layout/Layout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inbox from './pages/Inbox';
import StudentPortal from './pages/StudentPortal';
import CounsellorPortal from './pages/CounsellorPortal';
import CounselingPipeline from './pages/CounselingPipeline';
import LeadProfile from './pages/LeadProfile';
import Leads from './pages/Leads';
import Students from './pages/Students';
import StudentProfile from './pages/StudentProfile';
import Applications from './pages/Applications';
import Calendar from './pages/Calendar';
import VisaProcessing from './pages/VisaProcessing';
import Finance from './pages/Finance';
import Partners from './pages/Partners';
import PartnerProfile from './pages/PartnerProfile';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import TestPreparation from './pages/TestPreparation';
import BatchProfile from './pages/BatchProfile';
import MyProfile from './pages/MyProfile';
import HelpSupport from './pages/HelpSupport';
import Marketing from './pages/Marketing';
import FollowUps from './pages/FollowUps';

/** Redirect authenticated users to role-appropriate home. */
function RoleHome() {
  const { role } = useAuth();
  if (role === 'student') return <Navigate to="/portal" replace />;
  return <Dashboard />;
}

/** Only accessible by admin or counsellor (not student). */
function AdminCounsellorRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role === 'student') return <Navigate to="/portal" replace />;
  return <>{children}</>;
}

/** Only accessible by admin (not counsellor or student). */
function AdminOnlyRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role !== 'admin') return <Navigate to="/" replace />;
  return <>{children}</>;
}

/** Only accessible by counsellor. */
function CounsellorOnlyRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role !== 'counsellor') return <Navigate to="/" replace />;
  return <>{children}</>;
}

/** Only accessible by student. */
function StudentOnlyRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role !== 'student') return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated, role } = useAuth();

  return (
    <Routes>
      {/* Login — redirect if already authenticated */}
      <Route
        path="/login"
        element={
          isAuthenticated
            ? <Navigate to={role === 'student' ? '/portal' : '/'} replace />
            : <Login />
        }
      />

      {/* Student portal — standalone (no sidebar) */}
      <Route
        path="/portal"
        element={
          <StudentOnlyRoute>
            <StudentPortal />
          </StudentOnlyRoute>
        }
      />

      <Route
        path="/counsellor-portal"
        element={
          <CounsellorOnlyRoute>
            <CounsellorPortal />
          </CounsellorOnlyRoute>
        }
      />

      {/* Main CRM layout (admin + counsellor) */}
      <Route
        path="/"
        element={
          <AdminCounsellorRoute>
            <Layout />
          </AdminCounsellorRoute>
        }
      >
        <Route index element={<RoleHome />} />
        <Route path="inbox" element={<Inbox />} />
        <Route path="leads" element={<AdminOnlyRoute><Leads /></AdminOnlyRoute>} />
        <Route path="follow-ups" element={<FollowUps />} />
        <Route path="leads/:id" element={<AdminOnlyRoute><LeadProfile /></AdminOnlyRoute>} />
        <Route path="counseling" element={<CounselingPipeline />} />
        <Route path="counseling/:id" element={<LeadProfile />} />
        <Route path="students" element={<Students />} />
        <Route path="students/:id" element={<StudentProfile />} />
        <Route path="test-preparation" element={<AdminOnlyRoute><TestPreparation /></AdminOnlyRoute>} />
        <Route path="test-preparation/:id" element={<AdminOnlyRoute><BatchProfile /></AdminOnlyRoute>} />
        <Route path="applications" element={<Applications />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="visa-processing" element={<VisaProcessing />} />
        <Route path="my-profile" element={<MyProfile />} />
        <Route path="help-support" element={<AdminOnlyRoute><HelpSupport /></AdminOnlyRoute>} />

        {/* Admin-only routes */}
        <Route path="finance" element={<AdminOnlyRoute><Finance /></AdminOnlyRoute>} />
        <Route path="partners" element={<AdminOnlyRoute><Partners /></AdminOnlyRoute>} />
        <Route path="partners/:id" element={<AdminOnlyRoute><PartnerProfile /></AdminOnlyRoute>} />
        <Route path="reports" element={<AdminOnlyRoute><Reports /></AdminOnlyRoute>} />
        <Route path="settings" element={<AdminOnlyRoute><Settings /></AdminOnlyRoute>} />
        <Route path="marketing" element={<AdminOnlyRoute><Marketing /></AdminOnlyRoute>} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
