import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { HealthProvider } from './context/HealthContext';
import { SettingsProvider } from './context/SettingsContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { ActivityLogsPage } from './pages/ActivityLogsPage';
import { AddStudentPage } from './pages/AddStudentPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ApiExplorerPage } from './pages/ApiExplorerPage';
import { DatabaseStatusPage } from './pages/DatabaseStatusPage';
import { LandingPage } from './pages/LandingPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { OverviewPage } from './pages/OverviewPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { StudentsPage } from './pages/StudentsPage';
import { ThemeGalleryPage } from './pages/ThemeGalleryPage';

export default function App() {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <ToastProvider>
          <HealthProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/dashboard" element={<DashboardLayout />}>
                  <Route index element={<OverviewPage />} />
                  <Route path="students" element={<StudentsPage />} />
                  <Route path="students/add" element={<AddStudentPage />} />
                  <Route path="students/:id" element={<StudentProfilePage />} />
                  <Route path="analytics" element={<AnalyticsPage />} />
                  <Route path="api-explorer" element={<ApiExplorerPage />} />
                  <Route path="database" element={<DatabaseStatusPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="activity" element={<ActivityLogsPage />} />
                  <Route path="reports" element={<ReportsPage />} />
                  <Route path="themes" element={<ThemeGalleryPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </HealthProvider>
        </ToastProvider>
      </SettingsProvider>
    </ThemeProvider>
  );
}
