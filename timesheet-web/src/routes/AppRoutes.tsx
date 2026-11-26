import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute, RoleRoute, PublicOnlyRoute } from '../components/guard';
import { DashboardLayout } from '../components/layout';
import { LoginPage } from '../pages/auth';
import { TimesheetPage } from '../pages/timesheet/TimesheetPage';
import { ReportPage } from '../pages/report/ReportPage';
import { UserManagementPage } from '../pages/user/UserManagementPage';
import { ProjectManagementPage } from '../pages/project';
import { NotFoundPage, ForbiddenPage } from '../pages/error';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Rute Tamu (Public Only) */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Rute Terproteksi (Wajib Login) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Navigate to="/timesheets" replace />} />
          <Route path="/timesheets" element={<TimesheetPage />} />
          <Route path="/reports" element={<ReportPage />} />

          {/* Rute Khusus Administrator (Role Guard) */}
          <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
            <Route path="/users" element={<UserManagementPage />} />
            <Route path="/projects-management" element={<ProjectManagementPage />} />
          </Route>
        </Route>
      </Route>

      {/* Fallback Error Boundaries */}
      <Route path="/forbidden" element={<ForbiddenPage />} />
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
