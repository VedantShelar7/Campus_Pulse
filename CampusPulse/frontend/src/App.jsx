import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/StudentDashboard';
import AllPollsPage from './pages/AllPollsPage';
import PollDetailPage from './pages/PollDetailPage';
import PollResultsPage from './pages/PollResultsPage';
import VotingHistoryPage from './pages/VotingHistoryPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboard from './pages/AdminDashboard';
import CreatePollPage from './pages/CreatePollPage';
import ManagePollsPage from './pages/ManagePollsPage';
import ManageStudentsPage from './pages/ManageStudentsPage';
import AdminAnalyticsPage from './pages/AdminAnalyticsPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Student Routes */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
                  <DashboardLayout mode="student" />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="polls" element={<AllPollsPage />} />
              <Route path="polls/:pollId" element={<PollDetailPage />} />
              <Route path="results" element={<PollResultsPage />} />
              <Route path="results/:pollId" element={<PollResultsPage />} />
              <Route path="history" element={<VotingHistoryPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Administrator Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <DashboardLayout mode="admin" />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="polls" element={<ManagePollsPage />} />
              <Route path="create-poll" element={<CreatePollPage />} />
              <Route path="edit-poll/:pollId" element={<CreatePollPage />} />
              <Route path="students" element={<ManageStudentsPage />} />
              <Route path="analytics" element={<AdminAnalyticsPage />} />
              <Route path="results" element={<PollResultsPage />} />
              <Route path="results/:pollId" element={<PollResultsPage />} />
              <Route path="settings" element={<ProfilePage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
