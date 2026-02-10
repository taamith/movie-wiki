import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '@/shared/components/Layout';
import { ProtectedRoute } from '@/shared/components/ProtectedRoute';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { MoviesPage } from '@/features/movies/pages/MoviesPage';
import { MovieDetailPage } from '@/features/movies/pages/MovieDetailPage';
import { DashboardPage } from '@/features/admin/pages/DashboardPage';
import { UsersPage } from '@/features/admin/pages/UsersPage';
import { MasterDataPage } from '@/features/admin/pages/MasterDataPage';
import { ReportsPage } from '@/features/admin/pages/ReportsPage';
import { AuditLogsPage } from '@/features/admin/pages/AuditLogsPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />

        {/* Authenticated layout */}
        <Route element={<Layout />}>
          {/* Public browsing */}
          <Route path="/" element={<MoviesPage />} />
          <Route path="/movies/:movieId" element={<MovieDetailPage />} />

          {/* Admin-only routes */}
          <Route element={<ProtectedRoute requiredRole="Admin" />}>
            <Route path="/admin" element={<DashboardPage />} />
            <Route path="/admin/users" element={<UsersPage />} />
            <Route path="/admin/master-data" element={<MasterDataPage />} />
            <Route path="/admin/reports" element={<ReportsPage />} />
            <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
